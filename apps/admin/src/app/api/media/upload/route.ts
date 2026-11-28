import { NextRequest, NextResponse } from "next/server";
import type { Media } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth";
import { getSupabaseAdmin, MEDIA_BUCKET, buildStoragePath } from "@/lib/supabase";
import { enqueueMediaCleanup } from "@/lib/media-lifecycle";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import {
  previewMediaEnabled,
  removePreviewMedia,
  writePreviewMedia,
} from "@resto-hub/utils/preview-media";

export const runtime = "nodejs";

// Videos need more room than images while still keeping uploads bounded.
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
// Cap the number of files accepted in a single request.
const MAX_FILES_PER_REQUEST = 10;

// Allow safe raster images and browser-playable video formats. Validate both
// MIME type and extension. SVG remains excluded because it can embed scripts.
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);
const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".mp4",
  ".webm",
  ".mov",
]);

function isAllowedMedia(file: File): boolean {
  if (!ALLOWED_MIME_TYPES.has(file.type)) return false;
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  return ALLOWED_EXTENSIONS.has(ext);
}

export const POST = withAuth(
  async (request: NextRequest, { user }) => {
    try {
      const formData = await request.formData();
      const files = formData.getAll("files").filter((f): f is File => f instanceof File);

      if (files.length === 0) {
        return NextResponse.json({ message: "No files provided" }, { status: 400 });
      }

      if (files.length > MAX_FILES_PER_REQUEST) {
        return NextResponse.json(
          { message: `A maximum of ${MAX_FILES_PER_REQUEST} files can be uploaded at once` },
          { status: 400 }
        );
      }

      // Validate every file up front, before touching storage.
      for (const file of files) {
        if (!isAllowedMedia(file)) {
          return NextResponse.json(
            { message: `File "${file.name}" is not an allowed media type` },
            { status: 400 }
          );
        }
        const maxSize = file.type.startsWith("video/") ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
        if (file.size > maxSize) {
          return NextResponse.json(
            { message: `File "${file.name}" exceeds the ${maxSize / 1024 / 1024}MB limit` },
            { status: 400 }
          );
        }
      }

      const folder = (formData.get("folder") as string) || null;
      const alt = (formData.get("alt") as string) || null;
      const tagsRaw = (formData.get("tags") as string) || "";
      const tags = tagsRaw
        ? tagsRaw
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      // Optional client-extracted dimensions, aligned with files order.
      let dimensions: Array<{ width?: number; height?: number }> = [];
      const dimsRaw = formData.get("dimensions") as string | null;
      if (dimsRaw) {
        try {
          dimensions = JSON.parse(dimsRaw);
        } catch {
          dimensions = [];
        }
      }

      const created: Media[] = [];
      const uploadedPaths: string[] = [];
      const local = previewMediaEnabled();

      // Roll back storage objects and Media rows created earlier in the batch.
      const rollback = async () => {
        if (local) {
          await Promise.all(uploadedPaths.map(removePreviewMedia));
        } else if (uploadedPaths.length) {
          const { error } = await getSupabaseAdmin()
            .storage.from(MEDIA_BUCKET)
            .remove(uploadedPaths);
          if (error)
            await Promise.all(
              uploadedPaths.map((path) =>
                enqueueMediaCleanup(
                  path,
                  created.find((m) => m.storagePath === path)?.id,
                  "upload rollback"
                )
              )
            );
        }
        if (created.length) {
          await prisma.media.deleteMany({
            where: { id: { in: created.map((m) => m.id) } },
          });
        }
      };

      // Any failure inside the batch (storage or DB) rolls back everything
      // created so far, so a request never leaves partial results behind.
      try {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];

          const previewName = local ? randomUUID() + extname(file.name).toLowerCase() : null;
          const storagePath = previewName
            ? `preview/${previewName}`
            : buildStoragePath(file.name, folder);
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const mimeType = file.type || "application/octet-stream";

          let publicUrl: string;
          if (previewName) {
            await writePreviewMedia(previewName, buffer);
            publicUrl = `/api/preview-media/${previewName}`;
          } else {
            const bucket = getSupabaseAdmin().storage.from(MEDIA_BUCKET);
            const { error: uploadError } = await bucket.upload(storagePath, buffer, {
              contentType: mimeType,
              upsert: false,
            });

            if (uploadError) {
              await rollback();
              console.error("Storage upload error:", uploadError);
              return NextResponse.json(
                { message: `Failed to upload "${file.name}": ${uploadError.message}` },
                { status: 500 }
              );
            }
            publicUrl = bucket.getPublicUrl(storagePath).data.publicUrl;
          }

          uploadedPaths.push(storagePath);

          const dim = dimensions[i] || {};
          const media = await prisma.media.create({
            data: {
              fileName: file.name,
              url: publicUrl,
              storagePath,
              mimeType,
              size: file.size,
              width: typeof dim.width === "number" ? dim.width : null,
              height: typeof dim.height === "number" ? dim.height : null,
              alt,
              tags,
              folder,
              uploadedBy: user.userId,
            },
          });
          created.push(media);
        }
      } catch (batchError) {
        await rollback().catch((rollbackError) => {
          console.error("Rollback failed:", rollbackError);
          return Promise.all(
            uploadedPaths.map((path) =>
              enqueueMediaCleanup(
                path,
                created.find((m) => m.storagePath === path)?.id,
                "upload rollback"
              )
            )
          );
        });
        throw batchError;
      }

      return NextResponse.json({ data: created }, { status: 201 });
    } catch (error) {
      console.error("Upload media error:", error);
      const message = error instanceof Error ? error.message : "Internal server error";
      return NextResponse.json({ message }, { status: 500 });
    }
  },
  { module: "media", action: "create" }
);
