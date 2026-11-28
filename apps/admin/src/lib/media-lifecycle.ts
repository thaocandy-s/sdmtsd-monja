import { prisma } from "@/lib/prisma";
import { MEDIA_BUCKET, getSupabaseAdmin } from "@/lib/supabase";
import { isPreviewMediaPath, removePreviewMedia } from "@resto-hub/utils/preview-media";
import { collectHttpUrls, valueReferencesUrl } from "@/lib/media-reference-utils";
import { performMediaCleanup } from "@/lib/media-cleanup-core";

export type MediaReference = { type: string; id: string; label: string };

const scalarFields: Array<[string, string, string[]]> = [
  [
    "restaurant",
    "Restaurant",
    [
      "logoUrl",
      "faviconUrl",
      "homeIntroImageUrl",
      "monjaImageUrl",
      "challengeImageUrl",
      "otherImageUrl",
      "foreignMenuImages",
      "foodMenuImages",
      "drinkMenuImages",
    ],
  ],
  ["banner", "HeroBanner", ["imageUrl", "mobileImageUrl"]],
  ["event", "Event", ["imageUrl"]],
  ["food", "Food", ["imageUrl", "images"]],
  ["drink", "Drink", ["imageUrl", "images"]],
  ["buffet", "BuffetCourse", ["imageUrl", "images"]],
  ["tourist", "TourPlace", ["imageUrl", "images"]],
  ["challenge winner", "KatanukiWinner", ["imageUrl"]],
  ["beer art", "BeerArt", ["imageUrl"]],
  ["media coverage", "MediaCoverage", ["imageUrl"]],
  ["media outlet", "MediaOutlet", ["logoUrl"]],
];
const labelFields: Record<string, string[]> = {
  Restaurant: ["name"],
  HeroBanner: ["title"],
  Event: ["title"],
  Food: ["name"],
  Drink: ["name"],
  BuffetCourse: ["name"],
  TourPlace: ["name"],
  KatanukiWinner: ["participantName"],
  BeerArt: ["title"],
  MediaCoverage: ["title"],
  MediaOutlet: ["name"],
};

export async function findMediaReferences(url: string): Promise<MediaReference[]> {
  const refs: MediaReference[] = [];
  for (const [label, model, fields] of scalarFields) {
    const rows = await (prisma as any)[model.charAt(0).toLowerCase() + model.slice(1)].findMany({
      select: {
        id: true,
        ...Object.fromEntries(labelFields[model].map((field) => [field, true])),
        ...Object.fromEntries(fields.map((field) => [field, true])),
      },
    });
    for (const row of rows) {
      if (fields.some((field) => valueReferencesUrl(row[field], url)))
        refs.push({
          type: label,
          id: row.id,
          label: row.name ?? row.title ?? row.participantName ?? `${label} ${row.id}`,
        });
    }
  }
  const settings = await prisma.setting.findMany();
  for (const setting of settings)
    if (valueReferencesUrl(setting.value, url))
      refs.push({ type: "setting", id: setting.id, label: setting.key });
  return refs;
}

export async function listReferencedMediaUrls(): Promise<string[]> {
  const urls = new Set<string>();
  for (const [, model, fields] of scalarFields) {
    const rows = await (prisma as any)[model.charAt(0).toLowerCase() + model.slice(1)].findMany({
      select: Object.fromEntries(fields.map((field) => [field, true])),
    });
    for (const row of rows) for (const field of fields) collectHttpUrls(row[field], urls);
  }
  const settings = await prisma.setting.findMany({ select: { value: true } });
  settings.forEach((setting) => collectHttpUrls(setting.value, urls));
  return [...urls];
}

export async function enqueueMediaCleanup(
  storagePath: string,
  mediaId?: string | null,
  reason = "media deletion"
) {
  return prisma.mediaCleanupJob.upsert({
    where: { bucket_storagePath: { bucket: MEDIA_BUCKET, storagePath } },
    create: { bucket: MEDIA_BUCKET, storagePath, mediaId: mediaId ?? null, reason },
    update: { mediaId: mediaId ?? null, reason, nextAttemptAt: new Date() },
  });
}

export async function cleanupMediaByUrl(url: string | null | undefined, reason = "content update") {
  if (!url) return { deleted: false, pending: false, skipped: true };
  const media = await prisma.media.findFirst({ where: { url } });
  if (!media?.storagePath) return { deleted: false, pending: false, skipped: true };
  const refs = await findMediaReferences(url);
  if (refs.length) {
    // The caller may be in a legacy pre-delete path; retain a candidate job and
    // let the retry worker re-check references before touching Storage.
    await enqueueMediaCleanup(media.storagePath, media.id, reason);
    return { deleted: false, pending: true, skipped: true, references: refs };
  }
  return cleanupStoragePath(media.storagePath, media.id, reason);
}

export async function cleanupStoragePath(
  storagePath: string,
  mediaId?: string | null,
  reason = "media deletion"
) {
  return performMediaCleanup({
    storagePath,
    remove: async (path) => {
      if (isPreviewMediaPath(path)) return removePreviewMedia(path);
      const { error } = await getSupabaseAdmin().storage.from(MEDIA_BUCKET).remove([path]);
      if (error) throw error;
    },
    deleteMedia: async () => {
      if (mediaId) await prisma.media.deleteMany({ where: { id: mediaId } });
      await prisma.mediaCleanupJob.deleteMany({ where: { bucket: MEDIA_BUCKET, storagePath } });
    },
    enqueueRetry: async (error) => {
      await enqueueMediaCleanup(storagePath, mediaId, reason);
      console.error("Media cleanup queued:", storagePath, error);
    },
  });
}

export async function deleteMediaFromLibrary(mediaId: string) {
  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media) return { status: "missing" as const };
  const references = await findMediaReferences(media.url);
  if (references.length) return { status: "referenced" as const, references };
  const result = media.storagePath
    ? await cleanupStoragePath(media.storagePath, media.id, "media library deletion")
    : { deleted: false, pending: false };
  return result.pending ? { status: "pending" as const } : { status: "deleted" as const };
}

export async function retryMediaCleanupJobs(limit = 100) {
  const jobs = await prisma.mediaCleanupJob.findMany({
    where: { nextAttemptAt: { lte: new Date() } },
    orderBy: { nextAttemptAt: "asc" },
    take: limit,
  });
  let deleted = 0;
  for (const job of jobs) {
    try {
      const media = job.mediaId
        ? await prisma.media.findUnique({ where: { id: job.mediaId } })
        : null;
      if (media) {
        const references = await findMediaReferences(media.url);
        if (references.length) {
          await prisma.mediaCleanupJob.update({
            where: { id: job.id },
            data: {
              nextAttemptAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
              lastError: `Still referenced by ${references.map((ref) => `${ref.type}: ${ref.label}`).join(", ")}`,
            },
          });
          continue;
        }
      }
      if (isPreviewMediaPath(job.storagePath)) {
        await removePreviewMedia(job.storagePath);
      } else {
        const { error } = await getSupabaseAdmin()
          .storage.from(job.bucket)
          .remove([job.storagePath]);
        if (error) throw error;
      }
      if (job.mediaId) await prisma.media.deleteMany({ where: { id: job.mediaId } });
      await prisma.mediaCleanupJob.delete({ where: { id: job.id } });
      deleted++;
    } catch (error) {
      await prisma.mediaCleanupJob.update({
        where: { id: job.id },
        data: {
          attempts: { increment: 1 },
          nextAttemptAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          lastError: String(error).slice(0, 1000),
        },
      });
    }
  }
  return { processed: jobs.length, deleted, pending: jobs.length - deleted };
}
