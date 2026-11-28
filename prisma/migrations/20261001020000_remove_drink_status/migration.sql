DROP INDEX IF EXISTS "Drink_deletedAt_status_sortOrder_idx";

ALTER TABLE "Drink"
DROP COLUMN "status";

CREATE INDEX "Drink_deletedAt_sortOrder_idx" ON "Drink"("deletedAt", "sortOrder");
