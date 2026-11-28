DROP INDEX IF EXISTS "BeerArt_isPublished_sortOrder_idx";
ALTER TABLE "BeerArt" DROP COLUMN IF EXISTS "isPublished";
CREATE INDEX IF NOT EXISTS "BeerArt_sortOrder_idx" ON "BeerArt"("sortOrder");
