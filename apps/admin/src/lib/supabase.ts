import { createClient } from "@supabase/supabase-js";

import { cleanupMediaByUrl } from "./media-lifecycle";

let supabaseAdmin: ReturnType<typeof createClient> | undefined;

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase Storage is not configured.");
  return (supabaseAdmin ??= createClient(url, key));
}

export const MEDIA_BUCKET = "media";

/** Build a unique, safe storage path for an uploaded file. */
export function buildStoragePath(fileName: string, folder?: string | null): string {
  const ext = fileName.includes(".") ? fileName.slice(fileName.lastIndexOf(".")) : "";
  const base = fileName
    .replace(ext, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const prefix = folder ? `${folder.replace(/^\/+|\/+$/g, "")}/` : "";
  return `${prefix}${base || "file"}-${unique}${ext}`;
}

/** Central helper to delete a media object from Supabase and database by its public URL */
export async function deleteMediaByUrl(url: string | null | undefined): Promise<boolean> {
  if (!url) return false;
  const result = await cleanupMediaByUrl(url);
  return result.pending;
}
