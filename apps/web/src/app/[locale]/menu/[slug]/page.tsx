import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getTaxRate } from "@/lib/settings";
import { FoodDetail } from "./_components/FoodDetail";

// ISR: serve cached HTML, regenerate at most every 5 minutes
export const revalidate = 300;

export async function generateStaticParams() {
  const foods = await prisma.food.findMany({
    where: { deletedAt: null },
    select: { id: true },
  });
  return foods.map(({ id }) => ({ slug: id }));
}

// Deduplicated between generateMetadata and the page — one query per render
const getFood = cache((identifier: string) =>
  prisma.food.findFirst({
    where: {
      OR: [{ id: identifier }, { slug: identifier }],
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      imageUrl: true,
      images: true,
      isPopular: true,
      isRecommended: true,
      categoryId: true,
      category: { select: { id: true, name: true, slug: true } },
    },
  })
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const food = await getFood(slug);
  if (!food) return {};
  return {
    title: food.name,
    description: food.description || undefined,
    alternates: {
      canonical: `/${locale}/menu/${food.id}`,
      languages: Object.fromEntries(
          routing.locales.map((l) => [l, `/${l}/menu/${food.id}`])
        ),
    },
    openGraph: {
      title: food.name,
      description: food.description || undefined,
      images: food.imageUrl ? [food.imageUrl] : undefined,
    },
  };
}

export default async function FoodDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("menu");

  const food = await getFood(slug);

  if (!food) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">{t("notFound")}</h1>
        <Link href="/menu" className="text-gold-400 hover:text-gold-300">
          {t("backToList")}
        </Link>
      </main>
    );
  }

  // Related foods from the same category
  const [related, taxRate] = await Promise.all([
    prisma.food.findMany({
      where: {
        categoryId: food.categoryId,
        id: { not: food.id },
        deletedAt: null,
      },
      select: { id: true, name: true, slug: true, imageUrl: true, price: true },
      take: 4,
      orderBy: [{ isPopular: "desc" }, { sortOrder: "asc" }],
    }),
    getTaxRate(),
  ]);

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/menu"
        className="inline-flex items-center text-gold-400 hover:text-gold-300 mb-6"
      >
        &larr; {t("backToList")}
      </Link>

      <FoodDetail food={food} related={related} taxRate={taxRate} />
    </main>
  );
}
