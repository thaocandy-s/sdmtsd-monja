import { BeerOpeningVideo } from "@/shared/components/beer-opening-video";
import { HeroSection } from "./_components/HeroSection";
import { PopularMenuSection } from "./_components/PopularMenuSection";
import { BeerArtSection } from "./_components/BeerArtSection";
import { ChallengeSection } from "./_components/ChallengeSection";
import { TouristSection } from "./_components/TouristSection";
import { FaqSection } from "./_components/FaqSection";
import { RestaurantIntroSection } from "./_components/RestaurantIntroSection";
import { MonjaGuideSection } from "./_components/MonjaGuideSection";
import { OtherSection } from "./_components/OtherSection";
import { prisma } from "@/lib/prisma";
import { getTaxRate } from "@/lib/settings";
import { getRestaurant } from "@/lib/restaurant";

export const revalidate = 3600; // Cache page static response for 1 hour (ISR)

export default async function HomePage() {
  const [banners, popularFoods, beerArts, tourPlaces, faqs, taxRate, restaurant] =
    await Promise.all([
      prisma.heroBanner.findMany({
        where: { isActive: true, archivedAt: null },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.food.findMany({
        where: { isPopular: true, deletedAt: null },
        orderBy: [{ popularSortOrder: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.beerArt.findMany({
        where: { deletedAt: null },
        take: 4,
        orderBy: [{ isPopular: "desc" }, { sortOrder: "asc" }],
      }),
      prisma.tourPlace.findMany({
        where: { deletedAt: null },
        take: 3,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.faq.findMany({
        where: { isPublished: true, deletedAt: null },
        take: 3,
        orderBy: { sortOrder: "asc" },
      }),
      getTaxRate(),
      getRestaurant(),
    ]);

  const serializedBanners = banners.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    imageUrl: b.imageUrl,
    ctaLabel: b.ctaLabel,
    ctaUrl: b.ctaUrl,
  }));

  const serializedPopularFoods = popularFoods.map((f) => ({
    id: f.id,
    name: f.name,
    slug: f.slug,
    description: f.description,
    price: f.price,
    imageUrl: f.imageUrl,
    isPopular: f.isPopular,
  }));

  const serializedBeerArts = beerArts.map((b) => ({
    id: b.id,
    title: b.title,
    imageUrl: b.imageUrl,
  }));

  const serializedTourPlaces = tourPlaces.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    description: t.description,
    imageUrl: t.imageUrl,
  }));

  const serializedFaqs = faqs.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
  }));

  return (
    <main>
      <BeerOpeningVideo />
      <HeroSection initialBanners={serializedBanners} />

      <RestaurantIntroSection
        title={restaurant?.homeIntroTitle || restaurant?.name || ""}
        description={restaurant?.homeIntroDescription || restaurant?.description || null}
        imageUrl={restaurant?.homeIntroImageUrl || null}
      />

      <PopularMenuSection popularFoods={serializedPopularFoods} loading={false} taxRate={taxRate} />

      <MonjaGuideSection
        imageUrl={restaurant?.monjaImageUrl || null}
        videoUrl={restaurant?.monjaVideoUrl || null}
      />

      <BeerArtSection
        beerArts={serializedBeerArts}
        loading={false}
        content={
          restaurant
            ? {
                eyebrowEn: restaurant.beerArtEyebrowEn,
                eyebrowJa: restaurant.beerArtEyebrowJa,
                titleEn: restaurant.beerArtTitleEn,
                titleJa: restaurant.beerArtTitleJa,
                descriptionEn: restaurant.beerArtDescriptionEn,
                descriptionJa: restaurant.beerArtDescriptionJa,
              }
            : undefined
        }
      />

      <ChallengeSection
        content={
          restaurant
            ? {
                imageUrl: restaurant.challengeImageUrl,
                eyebrowEn: restaurant.challengeEyebrowEn,
                eyebrowJa: restaurant.challengeEyebrowJa,
                titleEn: restaurant.challengeTitleEn,
                titleJa: restaurant.challengeTitleJa,
                descriptionEn: restaurant.challengeDescriptionEn,
                descriptionJa: restaurant.challengeDescriptionJa,
              }
            : undefined
        }
      />

      <TouristSection tourPlaces={serializedTourPlaces} loading={false} />

      <FaqSection faqs={serializedFaqs} loading={false} />

      <OtherSection
        content={
          restaurant
            ? {
                imageUrl: restaurant.otherImageUrl,
                titleEn: restaurant.otherTitleEn,
                titleJa: restaurant.otherTitleJa,
                descriptionEn: restaurant.otherDescriptionEn,
                descriptionJa: restaurant.otherDescriptionJa,
              }
            : undefined
        }
      />
    </main>
  );
}
