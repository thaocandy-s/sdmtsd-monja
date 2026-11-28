import { NextResponse } from "next/server";
import { withAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MEDIA_BUCKET, getSupabaseAdmin } from "@/lib/supabase";
import { listReferencedMediaUrls } from "@/lib/media-lifecycle";

export const GET = withAuth(
  async () => {
    try {
      const mediaRows = await prisma.media.findMany({
        select: { id: true, url: true, storagePath: true },
      });
      const trackedPaths = new Set(mediaRows.map((row) => row.storagePath));
      const contentUrls = await listReferencedMediaUrls();
      const trackedUrls = new Set(mediaRows.map((row) => row.url));
      const orphanObjects: string[] = [];
      const bucketPaths = new Set<string>();
      const inspectFolder = async (folder: string | undefined): Promise<void> => {
        let offset = 0;
        while (true) {
          const { data, error } = await getSupabaseAdmin()
            .storage.from(MEDIA_BUCKET)
            .list(folder, { limit: 1000, offset });
          if (error) throw error;
          if (!data?.length) break;
          for (const entry of data) {
            const path = folder ? `${folder}/${entry.name}` : entry.name;
            if (entry.id === null) await inspectFolder(path);
            else {
              bucketPaths.add(path);
              if (!trackedPaths.has(path)) orphanObjects.push(path);
            }
          }
          if (data.length < 1000) break;
          offset += data.length;
        }
      };
      await inspectFolder(undefined);
      const missingMediaRows = mediaRows
        .filter((row) => !bucketPaths.has(row.storagePath))
        .map((row) => ({ id: row.id, storagePath: row.storagePath, url: row.url }));
      const contentUrlsWithoutMedia = contentUrls.filter((url) => !trackedUrls.has(url));
      return NextResponse.json({
        reportOnly: true,
        bucket: MEDIA_BUCKET,
        orphanObjects,
        missingMediaRows,
        contentUrlsWithoutMedia,
      });
    } catch (error) {
      console.error("Media storage report error:", error);
      return NextResponse.json({ message: "Report failed" }, { status: 500 });
    }
  },
  { module: "media", action: "read" }
);
