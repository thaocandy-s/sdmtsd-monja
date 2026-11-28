ALTER TABLE "Food" ADD COLUMN "popularSortOrder" INTEGER;

WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY "sortOrder", "createdAt", id) AS position
  FROM "Food"
  WHERE "isPopular" = true AND "deletedAt" IS NULL
)
UPDATE "Food" AS food
SET "popularSortOrder" = ranked.position
FROM ranked
WHERE food.id = ranked.id;

CREATE INDEX "Food_isPopular_popularSortOrder_idx" ON "Food"("isPopular", "popularSortOrder");

CREATE TABLE "CustomerMonjaPhoto" (
  "id" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "caption" TEXT NOT NULL,
  "customerName" TEXT,
  "photographedAt" TIMESTAMP(3),
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "CustomerMonjaPhoto_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CustomerMonjaPhoto_isPublished_sortOrder_idx" ON "CustomerMonjaPhoto"("isPublished", "sortOrder");
CREATE INDEX "CustomerMonjaPhoto_deletedAt_sortOrder_idx" ON "CustomerMonjaPhoto"("deletedAt", "sortOrder");

CREATE TABLE "Poster" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "startDate" TIMESTAMP(3),
  "endDate" TIMESTAMP(3),
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "Poster_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Poster_isPublished_sortOrder_idx" ON "Poster"("isPublished", "sortOrder");
CREATE INDEX "Poster_deletedAt_sortOrder_idx" ON "Poster"("deletedAt", "sortOrder");

UPDATE "Restaurant"
SET "socialLinks" = (
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', key,
    'label', CASE key WHEN 'twitter' THEN 'X' ELSE initcap(key) END,
    'url', value,
    'icon', key,
    'sortOrder', ordinal - 1
  ) ORDER BY ordinal), '[]'::jsonb)
  FROM jsonb_each_text("Restaurant"."socialLinks"::jsonb) WITH ORDINALITY AS links(key, value, ordinal)
  WHERE value <> ''
)
WHERE "socialLinks" IS NOT NULL AND jsonb_typeof("socialLinks"::jsonb) = 'object';

UPDATE "BeerArt"
SET title = replace(replace(replace(title, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    description = replace(replace(replace(description, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート')
WHERE title LIKE '%ビールアート%' OR title LIKE '%泡アートビール%'
   OR description LIKE '%ビールアート%' OR description LIKE '%泡アートビール%';

UPDATE "HeroBanner"
SET title = replace(replace(replace(title, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    subtitle = replace(replace(replace(subtitle, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    "ctaLabel" = replace(replace(replace("ctaLabel", '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート');

UPDATE "Restaurant"
SET description = replace(replace(replace(description, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    "homeIntroTitle" = replace(replace(replace("homeIntroTitle", '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    "homeIntroDescription" = replace(replace(replace("homeIntroDescription", '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    "beerArtTitleJa" = replace(replace(replace("beerArtTitleJa", '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    "beerArtDescriptionJa" = replace(replace(replace("beerArtDescriptionJa", '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート');

UPDATE "MediaCoverage"
SET title = replace(replace(replace(title, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート'),
    description = replace(replace(replace(description, '泡アートビールは', 'ビール泡アート'), '泡アートビール', 'ビール泡アート'), 'ビールアート', 'ビール泡アート');

INSERT INTO "Permission" (id, "roleId", module, action, "createdAt")
SELECT lower(role.name) || '-' || module.name || '-' || action.name, role.id, module.name, action.name, CURRENT_TIMESTAMP
FROM "Role" role
CROSS JOIN (VALUES ('monjaGallery'), ('posters')) AS module(name)
CROSS JOIN (VALUES ('create'), ('read'), ('update'), ('delete'), ('publish')) AS action(name)
WHERE role.name IN ('ADMIN', 'MANAGER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO "Permission" (id, "roleId", module, action, "createdAt")
SELECT 'editor-' || module.name || '-' || action.name, role.id, module.name, action.name, CURRENT_TIMESTAMP
FROM "Role" role
CROSS JOIN (VALUES ('monjaGallery'), ('posters')) AS module(name)
CROSS JOIN (VALUES ('create'), ('read'), ('update'), ('publish')) AS action(name)
WHERE role.name = 'EDITOR'
ON CONFLICT (id) DO NOTHING;
