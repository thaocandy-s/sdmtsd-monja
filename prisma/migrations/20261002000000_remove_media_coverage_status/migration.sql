DROP INDEX IF EXISTS "MediaCoverage_isPublished_sortOrder_idx";
DROP INDEX IF EXISTS "MediaCoverage_category_isPublished_idx";

ALTER TABLE "MediaCoverage" DROP COLUMN IF EXISTS "isPublished";

CREATE INDEX IF NOT EXISTS "MediaCoverage_sortOrder_idx" ON "MediaCoverage"("sortOrder");
CREATE INDEX IF NOT EXISTS "MediaCoverage_category_sortOrder_idx" ON "MediaCoverage"("category", "sortOrder");

DROP INDEX IF EXISTS "MediaOutlet_isActive_sortOrder_idx";
ALTER TABLE "MediaOutlet" DROP COLUMN IF EXISTS "isActive";
CREATE INDEX IF NOT EXISTS "MediaOutlet_sortOrder_idx" ON "MediaOutlet"("sortOrder");
