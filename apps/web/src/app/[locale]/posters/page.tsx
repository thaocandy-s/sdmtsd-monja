import { prisma } from "@/lib/prisma";
import { GalleryLightbox } from "@/shared/components/gallery-lightbox";
import { getTranslations } from "next-intl/server";

export const revalidate = 3600;

export default async function PostersPage() {
  const t = await getTranslations("posters");
  const posters = await prisma.heroBanner.findMany({
    where: { archivedAt: { not: null } },
    orderBy: [{ archivedAt: "desc" }, { id: "asc" }],
  });
  const items = posters.map((poster) => ({
    id: poster.id,
    imageUrl: poster.imageUrl,
    title: poster.title,
    description: poster.archiveDescription ?? poster.subtitle ?? "",
    meta:
      [poster.startDate?.toLocaleDateString("ja-JP"), poster.endDate?.toLocaleDateString("ja-JP")]
        .filter(Boolean)
        .join(" – ") || null,
  }));
  return (
    <main className="min-h-screen px-4 pb-20 pt-28">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-3 text-center font-jp text-4xl font-bold text-foreground">
          {t("title")}
        </h1>
        <p className="mb-10 text-center text-foreground-secondary">{t("description")}</p>
        {items.length ? (
          <GalleryLightbox items={items} />
        ) : (
          <p className="py-16 text-center text-foreground-secondary">{t("empty")}</p>
        )}
      </div>
    </main>
  );
}
