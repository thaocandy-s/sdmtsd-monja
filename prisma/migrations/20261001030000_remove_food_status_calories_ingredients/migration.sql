DROP INDEX IF EXISTS "Food_deletedAt_status_sortOrder_idx";

ALTER TABLE "Food"
DROP COLUMN "status",
DROP COLUMN "calories",
DROP COLUMN "ingredients";

CREATE INDEX "Food_deletedAt_sortOrder_idx" ON "Food"("deletedAt", "sortOrder");
