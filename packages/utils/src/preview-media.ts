import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const directory = join(tmpdir(), "resto-hub-preview-media");
const types: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export function previewMediaEnabled() {
  return process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function isPreviewMediaPath(path: string) {
  return /^preview\/[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/.test(path);
}

export async function writePreviewMedia(name: string, bytes: Buffer) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(join(directory, name), bytes, { flag: "wx" });
}

export async function removePreviewMedia(path: string) {
  if (!previewMediaEnabled() || !isPreviewMediaPath(path))
    throw new Error("Invalid preview media path");
  await unlink(join(directory, path.slice("preview/".length))).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

export async function servePreviewMedia(name: string) {
  if (!previewMediaEnabled() || !isPreviewMediaPath(`preview/${name}`))
    return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(join(directory, name));
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": types[name.split(".").at(-1)!],
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return new Response(null, { status: 404 });
    throw error;
  }
}
