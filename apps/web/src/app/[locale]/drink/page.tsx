import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getTaxRate } from "@/lib/settings";
import { getRestaurant } from "@/lib/restaurant";
import { MenuGalleryModal } from "@/shared/components/MenuGalleryModal";
import { DrinkContent } from "./_components/DrinkContent";

// ISR: serve cached HTML, regenerate at most every 5 minutes
export const revalidate = 300;

export default async function DrinkPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("drink");

  const [drinks, categories] = await Promise.all([
    prisma.drink.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        imageUrl: true,
        isPopular: true,
        category: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ isPopular: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
      // Payload guardrail — revisit server pagination if content exceeds this
      take: 200,
    }),
    prisma.drinkCategory.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: {
          select: { drinks: { where: { deletedAt: null } } },
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const [taxRate, restaurant] = await Promise.all([getTaxRate(), getRestaurant()]);

  const activeCategories = categories.filter((cat) => cat._count.drinks > 0);

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="mb-4 text-4xl font-jp font-bold text-gold-400">{t("title")}</h1>
          <p className="text-foreground-secondary">{t("subtitle")}</p>
        </div>
        <MenuGalleryModal
          images={restaurant?.drinkMenuImages || []}
          logoUrl={restaurant?.logoUrl}
          title={t("overviewTitle")}
          description={t("overviewDescription")}
          triggerLabel={t("overviewButton")}
          closeLabel={t("closeOverview")}
        />
      </div>

      <DrinkContent drinks={drinks} categories={activeCategories} taxRate={taxRate} />
    </main>
  );
}
