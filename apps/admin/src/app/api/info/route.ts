import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth";
import { cleanupMediaByUrl } from "@/lib/media-lifecycle";
import { z } from "zod";

const SOCIAL_ICONS = [
  "instagram",
  "facebook",
  "twitter",
  "line",
  "tiktok",
  "youtube",
  "google",
  "link",
] as const;
const socialLinksSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(100),
      label: z.string().trim().min(1).max(100),
      url: z.string().url().max(2048),
      icon: z.enum(SOCIAL_ICONS),
      sortOrder: z.number().int().nonnegative(),
    })
  )
  .max(30);

export async function GET() {
  try {
    const restaurant = await prisma.restaurant.findFirst();
    return NextResponse.json({ data: restaurant });
  } catch (error) {
    console.error("Get restaurant info error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

const brandAssetsSchema = z.object({
  name: z.string().trim().min(1),
  logoUrl: z.string(),
  faviconUrl: z.string(),
  logoSubtitle: z.string(),
});

export const PATCH = withAuth(
  async (request: NextRequest) => {
    const parsed = brandAssetsSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json({ message: "Invalid brand assets" }, { status: 400 });
    const existing = await prisma.restaurant.findFirst();
    if (!existing) return NextResponse.json({ message: "Restaurant not found" }, { status: 404 });
    const data = await prisma.restaurant.update({ where: { id: existing.id }, data: parsed.data });
    const replaced = [existing.logoUrl, existing.faviconUrl].filter((url): url is string =>
      Boolean(url && url !== data.logoUrl && url !== data.faviconUrl)
    );
    const cleanup = await Promise.all(
      [...new Set(replaced)].map((url) => cleanupMediaByUrl(url, "brand asset update"))
    );
    return NextResponse.json({ data, cleanupPending: cleanup.some((entry) => entry.pending) });
  },
  { module: "info", action: "update" }
);

export const PUT = withAuth(
  async (request: NextRequest) => {
    try {
      const body = await request.json();
      const {
        name,
        slug,
        description,
        address,
        phone,
        email,
        latitude,
        longitude,
        googlePlaceId,
        googleMapQuery,
        openingHours,
        holidays,
        socialLinks,
        logoUrl,
        faviconUrl,
        logoSubtitle,
        heroButtonText,
        heroButtonUrl,
        homeIntroTitle,
        homeIntroDescription,
        homeIntroImageUrl,
        showHomeIntro,
        monjaImageUrl,
        monjaVideoUrl,
        showMonjaSection,
        beerArtEyebrowEn,
        beerArtEyebrowJa,
        beerArtTitleEn,
        beerArtTitleJa,
        beerArtDescriptionEn,
        beerArtDescriptionJa,
        challengeImageUrl,
        challengeEyebrowEn,
        challengeEyebrowJa,
        challengeTitleEn,
        challengeTitleJa,
        challengeDescriptionEn,
        challengeDescriptionJa,
        otherImageUrl,
        otherTitleEn,
        otherTitleJa,
        otherDescriptionEn,
        otherDescriptionJa,
        foreignMenuImages,
        foodMenuImages,
        drinkMenuImages,
        isActive,
      } = body;

      const parsedSocialLinks = socialLinksSchema.safeParse(socialLinks);
      if (!parsedSocialLinks.success) {
        return NextResponse.json(
          { message: "Invalid social links", errors: parsedSocialLinks.error.flatten() },
          { status: 400 }
        );
      }
      const normalizedSocialLinks = parsedSocialLinks.data.map((item, sortOrder) => ({
        ...item,
        sortOrder,
      }));

      let restaurant = await prisma.restaurant.findFirst();
      const imageFields = [
        "logoUrl",
        "faviconUrl",
        "homeIntroImageUrl",
        "monjaImageUrl",
        "challengeImageUrl",
        "otherImageUrl",
        "foreignMenuImages",
        "foodMenuImages",
        "drinkMenuImages",
      ] as const;
      const removedUrls = new Set<string>();
      if (restaurant)
        for (const field of imageFields) {
          const before = restaurant[field];
          const after = body[field];
          if (Array.isArray(before)) {
            for (const url of before)
              if (!Array.isArray(after) || !after.includes(url)) removedUrls.add(url);
          } else if (before && before !== after) removedUrls.add(before);
        }

      if (restaurant) {
        restaurant = await prisma.restaurant.update({
          where: { id: restaurant.id },
          data: {
            name,
            slug,
            description,
            address,
            phone,
            email,
            latitude: latitude ? parseFloat(latitude) : null,
            longitude: longitude ? parseFloat(longitude) : null,
            googlePlaceId: googlePlaceId || null,
            googleMapQuery: googleMapQuery || null,
            openingHours,
            holidays,
            socialLinks: normalizedSocialLinks,
            logoUrl,
            faviconUrl,
            logoSubtitle,
            heroButtonText,
            heroButtonUrl,
            homeIntroTitle,
            homeIntroDescription,
            homeIntroImageUrl,
            showHomeIntro,
            monjaImageUrl,
            monjaVideoUrl,
            showMonjaSection,
            beerArtEyebrowEn,
            beerArtEyebrowJa,
            beerArtTitleEn,
            beerArtTitleJa,
            beerArtDescriptionEn,
            beerArtDescriptionJa,
            challengeImageUrl,
            challengeEyebrowEn,
            challengeEyebrowJa,
            challengeTitleEn,
            challengeTitleJa,
            challengeDescriptionEn,
            challengeDescriptionJa,
            otherImageUrl,
            otherTitleEn,
            otherTitleJa,
            otherDescriptionEn,
            otherDescriptionJa,
            foreignMenuImages: Array.isArray(foreignMenuImages) ? foreignMenuImages : [],
            foodMenuImages: Array.isArray(foodMenuImages) ? foodMenuImages : [],
            drinkMenuImages: Array.isArray(drinkMenuImages) ? drinkMenuImages : [],
            isActive,
          },
        });
      } else {
        restaurant = await prisma.restaurant.create({
          data: {
            name: name || "Restaurant",
            slug: slug || "restaurant",
            description,
            address,
            phone,
            email,
            latitude: latitude ? parseFloat(latitude) : null,
            longitude: longitude ? parseFloat(longitude) : null,
            googlePlaceId: googlePlaceId || null,
            googleMapQuery: googleMapQuery || null,
            openingHours,
            holidays,
            socialLinks: normalizedSocialLinks,
            logoUrl,
            faviconUrl,
            logoSubtitle,
            heroButtonText,
            heroButtonUrl,
            homeIntroTitle,
            homeIntroDescription,
            homeIntroImageUrl,
            showHomeIntro: showHomeIntro !== false,
            monjaImageUrl,
            monjaVideoUrl,
            showMonjaSection: showMonjaSection !== false,
            beerArtEyebrowEn,
            beerArtEyebrowJa,
            beerArtTitleEn,
            beerArtTitleJa,
            beerArtDescriptionEn,
            beerArtDescriptionJa,
            challengeImageUrl,
            challengeEyebrowEn,
            challengeEyebrowJa,
            challengeTitleEn,
            challengeTitleJa,
            challengeDescriptionEn,
            challengeDescriptionJa,
            otherImageUrl,
            otherTitleEn,
            otherTitleJa,
            otherDescriptionEn,
            otherDescriptionJa,
            foreignMenuImages: Array.isArray(foreignMenuImages) ? foreignMenuImages : [],
            foodMenuImages: Array.isArray(foodMenuImages) ? foodMenuImages : [],
            drinkMenuImages: Array.isArray(drinkMenuImages) ? drinkMenuImages : [],
            isActive: isActive !== false,
          },
        });
      }

      const cleanup = await Promise.all(
        [...removedUrls].map((url) => cleanupMediaByUrl(url, "restaurant image update"))
      );

      return NextResponse.json({
        data: restaurant,
        cleanupPending: cleanup.some((entry) => entry.pending),
      });
    } catch (error) {
      console.error("Update restaurant info error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "info", action: "update" }
);
