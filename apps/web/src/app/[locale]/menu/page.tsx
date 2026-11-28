import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getTaxRate } from "@/lib/settings";
import { getRestaurant } from "@/lib/restaurant";
import { MenuGalleryModal } from "@/shared/components/MenuGalleryModal";
import { MenuContent } from "./_components/MenuContent";

// ISR: serve cached HTML, regenerate at most every 5 minutes
export const revalidate = 300;

export default async function MenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("menu");

  const [foods, categories] = await Promise.all([
    prisma.food.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        imageUrl: true,
        isPopular: true,
        isRecommended: true,
        category: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ isPopular: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
      // Payload guardrail — revisit server pagination if content exceeds this
      take: 200,
    }),
    prisma.foodCategory.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: { foods: { where: { deletedAt: null } } },
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const [taxRate, restaurant] = await Promise.all([getTaxRate(), getRestaurant()]);

  const activeCategories = categories.filter((cat) => cat._count.foods > 0);

  // schema.org Menu structured data built from the already-fetched foods
  const menuJsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: t("title"),
    hasMenuSection: activeCategories.map((cat) => ({
      "@type": "MenuSection",
      name: cat.name,
      hasMenuItem: foods
        .filter((food) => food.category.id === cat.id)
        .map((food) => ({
          "@type": "MenuItem",
          name: food.name,
          ...(food.description ? { description: food.description } : {}),
          ...(food.imageUrl ? { image: food.imageUrl } : {}),
          offers: {
            "@type": "Offer",
            price: food.price,
            priceCurrency: "JPY",
          },
        })),
    })),
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(menuJsonLd) }}
      />
      <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="mb-4 text-4xl font-jp font-bold text-gold-400">{t("title")}</h1>
          <p className="text-foreground-secondary">{t("subtitle")}</p>
        </div>
        <MenuGalleryModal
          images={restaurant?.foodMenuImages || []}
          logoUrl={restaurant?.logoUrl}
          title={t("overviewTitle")}
          description={t("overviewDescription")}
          triggerLabel={t("overviewButton")}
          closeLabel={t("closeOverview")}
        />
      </div>

      <MenuContent foods={foods} categories={activeCategories} taxRate={taxRate} />
    </main>
  );
}
