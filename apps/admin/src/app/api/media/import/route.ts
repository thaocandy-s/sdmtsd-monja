import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth";
import { buildStoragePath, MEDIA_BUCKET, getSupabaseAdmin } from "@/lib/supabase";
import { enqueueMediaCleanup } from "@/lib/media-lifecycle";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 10_000;
const ALLOWED_IMAGE_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/avif", ".avif"],
]);

function isPrivateAddress(address: string): boolean {
  if (address === "::1" || address === "0:0:0:0:0:0:0:1") return true;
  if (address.startsWith("fe80:") || address.startsWith("fc") || address.startsWith("fd")) {
    return true;
  }

  const mappedIpv4 = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1];
  const ipv4 = mappedIpv4 ?? (isIP(address) === 4 ? address : null);
  if (!ipv4) return false;

  const [a, b] = ipv4.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

async function assertSafeUrl(rawUrl: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Invalid image URL");
  }

  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    throw new Error("Only standard HTTPS image URLs are allowed");
  }

  const addresses = await lookup(url.hostname, { all: true, verbatim: true });
  if (addresses.length === 0 || addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new Error("The image host is not allowed");
  }
  return url;
}

async function fetchRemoteImage(rawUrl: string): Promise<Response> {
  let url = await assertSafeUrl(rawUrl);

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif" },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || redirects === MAX_REDIRECTS) throw new Error("Too many image redirects");
      url = await assertSafeUrl(new URL(location, url).toString());
      continue;
    }

    if (!response.ok) throw new Error(`Image source returned HTTP ${response.status}`);
    return response;
  }

  throw new Error("Unable to download image");
}

async function readBoundedBody(response: Response): Promise<Buffer> {
  const declaredSize = Number(response.headers.get("content-length") || 0);
  if (declaredSize > MAX_IMAGE_SIZE) throw new Error("Image exceeds the 10MB limit");
  if (!response.body) throw new Error("Image response has no body");

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_IMAGE_SIZE) {
      await reader.cancel();
      throw new Error("Image exceeds the 10MB limit");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function hasExpectedSignature(buffer: Buffer, mimeType: string): boolean {
  if (mimeType === "image/jpeg")
    return buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (mimeType === "image/png") {
    return buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimeType === "image/gif") {
    const signature = buffer.subarray(0, 6).toString("ascii");
    return signature === "GIF87a" || signature === "GIF89a";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return (
      buffer.subarray(4, 8).toString("ascii") === "ftyp" &&
      buffer.subarray(8, 32).includes(Buffer.from("avif"))
    );
  }
  return false;
}

export const POST = withAuth(
  async (request: NextRequest, { user }) => {
    try {
      const body = (await request.json()) as { url?: unknown; folder?: unknown };
      if (typeof body.url !== "string" || !body.url.trim()) {
        return NextResponse.json({ message: "Image URL is required" }, { status: 400 });
      }

      const response = await fetchRemoteImage(body.url.trim());
      const mimeType = response.headers.get("content-type")?.split(";", 1)[0].toLowerCase() || "";
      const extension = ALLOWED_IMAGE_TYPES.get(mimeType);
      if (!extension) {
        return NextResponse.json(
          { message: "URL must point to a supported raster image" },
          { status: 400 }
        );
      }

      const buffer = await readBoundedBody(response);
      if (!hasExpectedSignature(buffer, mimeType)) {
        return NextResponse.json(
          { message: "Downloaded content is not a valid image" },
          { status: 400 }
        );
      }
      const sourceName =
        new URL(body.url).pathname
          .split("/")
          .pop()
          ?.replace(/\.[^.]+$/, "") || "imported-image";
      const folder = typeof body.folder === "string" ? body.folder : null;
      const storagePath = buildStoragePath(`${sourceName}${extension}`, folder);
      const { error: uploadError } = await getSupabaseAdmin()
        .storage.from(MEDIA_BUCKET)
        .upload(storagePath, buffer, { contentType: mimeType, upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const { data: publicData } = getSupabaseAdmin()
        .storage.from(MEDIA_BUCKET)
        .getPublicUrl(storagePath);
      try {
        const media = await prisma.media.create({
          data: {
            fileName: `${sourceName}${extension}`,
            url: publicData.publicUrl,
            storagePath,
            mimeType,
            size: buffer.byteLength,
            folder,
            uploadedBy: user.userId,
          },
        });
        return NextResponse.json({ data: media }, { status: 201 });
      } catch (error) {
        try {
          const { error: cleanupError } = await getSupabaseAdmin()
            .storage.from(MEDIA_BUCKET)
            .remove([storagePath]);
          if (cleanupError) await enqueueMediaCleanup(storagePath, null, "import rollback");
        } catch (cleanupError) {
          console.error("Import rollback failed:", cleanupError);
          await enqueueMediaCleanup(storagePath, null, "import rollback");
        }
        throw error;
      }
    } catch (error) {
      console.error("Import remote image error:", error);
      const message = error instanceof Error ? error.message : "Failed to import image";
      const status = message.includes("HTTP") ? 422 : 400;
      return NextResponse.json({ message }, { status });
    }
  },
  { module: "media", action: "create" }
);
