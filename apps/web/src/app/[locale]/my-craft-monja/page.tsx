import { prisma } from "@/lib/prisma";
import { GalleryLightbox } from "@/shared/components/gallery-lightbox";
import { getTranslations } from "next-intl/server";

export const revalidate = 3600;

export default async function MyCraftMonjaPage() {
  const t = await getTranslations("myCraftMonja");
  const photos = await prisma.customerMonjaPhoto.findMany({
    where: { isPublished: true, deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  const items = photos.map((photo) => ({
    id: photo.id,
    imageUrl: photo.imageUrl,
    title: photo.customerName || t("title"),
    description: photo.caption,
    meta: photo.photographedAt?.toLocaleDateString("ja-JP") || null,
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
