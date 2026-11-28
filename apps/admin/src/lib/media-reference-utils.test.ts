import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { collectHttpUrls, valueReferencesUrl } from "./media-reference-utils";
import { performMediaCleanup } from "./media-cleanup-core";

describe("media reference helpers", () => {
  it("matches URLs in scalar fields, arrays, and nested settings JSON", () => {
    const url = "https://storage.example/media/photo.jpg";
    assert.equal(valueReferencesUrl(url, url), true);
    assert.equal(valueReferencesUrl(["other", url], url), true);
    assert.equal(valueReferencesUrl({ hero: { image: url } }, url), true);
    assert.equal(valueReferencesUrl({ hero: { image: "other" } }, url), false);
  });

  it("deduplicates URLs collected from arrays and settings structures", () => {
    const url = "https://storage.example/media/photo.jpg";
    const found = collectHttpUrls({
      images: [url, url],
      settings: { hero: url, local: "/local.png" },
    });
    assert.deepEqual([...found], [url]);
  });

  it("deletes media metadata only after storage removal succeeds", async () => {
    const calls: string[] = [];
    const result = await performMediaCleanup({
      storagePath: "menu/photo.jpg",
      remove: async (path) => {
        calls.push(`storage:${path}`);
      },
      deleteMedia: async () => {
        calls.push("media");
      },
      enqueueRetry: async () => {
        calls.push("retry");
      },
    });
    assert.deepEqual(result, { deleted: true, pending: false });
    assert.deepEqual(calls, ["storage:menu/photo.jpg", "media"]);
  });

  it("keeps cleanup metadata queued when storage removal fails", async () => {
    const calls: string[] = [];
    const result = await performMediaCleanup({
      storagePath: "menu/photo.jpg",
      remove: async () => {
        throw new Error("storage unavailable");
      },
      deleteMedia: async () => {
        calls.push("media");
      },
      enqueueRetry: async () => {
        calls.push("retry");
      },
    });
    assert.deepEqual(result, { deleted: false, pending: true });
    assert.deepEqual(calls, ["retry"]);
  });
});
