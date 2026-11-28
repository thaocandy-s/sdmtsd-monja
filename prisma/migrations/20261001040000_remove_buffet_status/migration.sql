DROP INDEX IF EXISTS "BuffetCourse_deletedAt_status_sortOrder_idx";

ALTER TABLE "BuffetCourse"
DROP COLUMN "status";

CREATE INDEX "BuffetCourse_deletedAt_sortOrder_idx"
ON "BuffetCourse"("deletedAt", "sortOrder");
