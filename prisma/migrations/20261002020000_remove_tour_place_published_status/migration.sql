DROP INDEX IF EXISTS "TourPlace_isPublished_sortOrder_idx";
DROP INDEX IF EXISTS "TourPlace_sortOrder_idx";
ALTER TABLE "TourPlace" DROP COLUMN IF EXISTS "isPublished";
CREATE INDEX IF NOT EXISTS "TourPlace_sortOrder_idx" ON "TourPlace"("sortOrder");
