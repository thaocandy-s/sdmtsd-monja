import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { deleteMediaByUrl } from "@/lib/supabase";
import { normalizeScope, updateOrdered } from "@/lib/ordering";
import { positionValue } from "@/lib/validation";

export const PUT = withAuthParams(
  async (request, { params }) => {
    try {
      const body = await request.json();
      const existing = await prisma.tourPlace.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Place not found" }, { status: 404 });

      if (body.slug && body.slug !== existing.slug) {
        const slugExists = await prisma.tourPlace.findUnique({ where: { slug: body.slug } });
        if (slugExists)
          return NextResponse.json({ message: "スポット名が既に存在します" }, { status: 400 });
      }

      const {
        name,
        slug,
        description,
        categoryId,
        address,
        latitude,
        longitude,
        websiteUrl,
        googleMapUrl,
        phone,
        imageUrl,
        images,
        openingHours,
      } = body;

      const position = positionValue.parse(body.position ?? body.sortOrder);
      const nextCategoryId = categoryId ?? existing.categoryId;

      const place = await updateOrdered(
        "tour-place",
        params.id,
        { position },
        (tx, resolvedSortOrder) =>
          tx.tourPlace.update({
            where: { id: params.id },
            data: {
              name,
              slug,
              description,
              category: nextCategoryId ? { connect: { id: nextCategoryId } } : undefined,
              address,
              latitude: latitude ? parseFloat(latitude as any) : null,
              longitude: longitude ? parseFloat(longitude as any) : null,
              websiteUrl,
              googleMapUrl,
              ...(phone !== undefined ? { phone } : {}),
              imageUrl,
              images: images || [],
              openingHours,
              ...(resolvedSortOrder !== undefined ? { sortOrder: resolvedSortOrder } : {}),
            },
            include: { category: true },
          })
      );
      const removedUrls = new Set<string>();
      if (body.imageUrl !== undefined && body.imageUrl !== existing.imageUrl && existing.imageUrl)
        removedUrls.add(existing.imageUrl);
      if (Array.isArray(body.images))
        existing.images
          .filter((url) => !body.images.includes(url))
          .forEach((url) => removedUrls.add(url));
      const cleanup = await Promise.all([...removedUrls].map((url) => deleteMediaByUrl(url)));
      return NextResponse.json({ data: place, cleanupPending: cleanup.some(Boolean) });
    } catch (error) {
      console.error("Update tourist place error:", error);
      const message = error instanceof Error ? error.message : "Internal server error";
      return NextResponse.json({ message }, { status: 500 });
    }
  },
  { module: "tourist", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.tourPlace.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Place not found" }, { status: 404 });

      await prisma.tourPlace.delete({ where: { id: params.id } });
      await normalizeScope("tour-place");
      const cleanup = await Promise.all(
        [existing.imageUrl, ...existing.images].map((url) => (url ? deleteMediaByUrl(url) : false))
      );
      return NextResponse.json({ message: "Place deleted", cleanupPending: cleanup.some(Boolean) });
    } catch (error) {
      console.error("Delete tourist place error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "tourist", action: "delete" }
);
