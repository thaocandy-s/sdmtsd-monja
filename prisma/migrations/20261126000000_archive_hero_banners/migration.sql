ALTER TABLE "HeroBanner" ADD COLUMN "archivedAt" TIMESTAMP(3),
ADD COLUMN "archiveDescription" TEXT;
CREATE INDEX "HeroBanner_archivedAt_idx" ON "HeroBanner"("archivedAt");

-- Preserve previously published posters as archived banner records.
INSERT INTO "HeroBanner" (id, title, "imageUrl", "isActive", "sortOrder", "startDate", "endDate", "archivedAt", "archiveDescription", "createdAt", "updatedAt")
SELECT id, title, "imageUrl", false, "sortOrder", "startDate", "endDate", "createdAt", description, "createdAt", "updatedAt"
FROM "Poster" WHERE "isPublished" AND "deletedAt" IS NULL
ON CONFLICT (id) DO NOTHING;
