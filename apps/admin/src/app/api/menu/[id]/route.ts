import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { deleteMediaByUrl } from "@/lib/supabase";
import { foodUpdateSchema } from "@/lib/validation";
import { normalizeScope, updateOrdered } from "@/lib/ordering";

// GET /api/menu/[id] - Get food by id
export const GET = withAuthParams(async (_request, { params }) => {
  try {
    const food = await prisma.food.findUnique({
      where: { id: params.id },
      include: { category: true },
    });

    if (!food) {
      return NextResponse.json({ message: "Food not found" }, { status: 404 });
    }

    return NextResponse.json({ data: food });
  } catch (error) {
    console.error("Get food error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
});

// PUT /api/menu/[id] - Update food
export const PUT = withAuthParams(
  async (request, { params }) => {
    try {
      const body = await request.json();
      const parsed = foodUpdateSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { message: "Invalid input", errors: parsed.error.flatten().fieldErrors },
          { status: 400 }
        );
      }

      const {
        name,
        slug,
        description,
        price,
        categoryId,
        imageUrl,
        images,
        isPopular,
        isRecommended,
        position,
      } = parsed.data;

      const existing = await prisma.food.findUnique({
        where: { id: params.id },
      });
      if (!existing) {
        return NextResponse.json({ message: "Food not found" }, { status: 404 });
      }

      // Check slug uniqueness if changed
      if (slug && slug !== existing.slug) {
        const slugExists = await prisma.food.findUnique({ where: { slug } });
        if (slugExists) {
          return NextResponse.json({ message: "メニュー名が既に存在します" }, { status: 400 });
        }
      }

      const food = await updateOrdered(
        "food",
        params.id,
        {
          previousScope: existing.categoryId,
          nextScope: categoryId ?? existing.categoryId,
          position,
        },
        async (tx, resolvedSortOrder) => {
          const popularMaximum =
            isPopular && !existing.isPopular
              ? await tx.food.aggregate({ _max: { popularSortOrder: true } })
              : null;
          return tx.food.update({
            where: { id: params.id },
            data: {
              name,
              slug,
              description,
              price,
              categoryId,
              imageUrl,
              images,
              isPopular,
              ...(isPopular === false
                ? { popularSortOrder: null }
                : isPopular && !existing.isPopular
                  ? { popularSortOrder: (popularMaximum?._max.popularSortOrder ?? 0) + 1 }
                  : {}),
              isRecommended,
              ...(resolvedSortOrder !== undefined ? { sortOrder: resolvedSortOrder } : {}),
            },
            include: { category: true },
          });
        }
      );

      // DB updated successfully — now it is safe to remove the replaced image
      const removedUrls = new Set<string>();
      if (imageUrl !== undefined && imageUrl !== existing.imageUrl && existing.imageUrl)
        removedUrls.add(existing.imageUrl);
      if (images !== undefined && Array.isArray(images))
        existing.images
          .filter((url) => !images.includes(url))
          .forEach((url) => removedUrls.add(url));
      const cleanupPending = (
        await Promise.all([...removedUrls].map((url) => deleteMediaByUrl(url)))
      ).some(Boolean);

      return NextResponse.json({ data: food, cleanupPending });
    } catch (error) {
      console.error("Update food error:", error);
      const message = error instanceof Error ? error.message : "Internal server error";
      return NextResponse.json({ message }, { status: 500 });
    }
  },
  { module: "menu", action: "update" }
);

// DELETE /api/menu/[id] - Soft delete food
export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.food.findUnique({
        where: { id: params.id },
      });
      if (!existing) {
        return NextResponse.json({ message: "Food not found" }, { status: 404 });
      }

      // Hard delete from database
      await prisma.food.delete({
        where: { id: params.id },
      });
      await normalizeScope("food", existing.categoryId);

      const cleanup = await Promise.all(
        [existing.imageUrl, ...existing.images].map((url) => (url ? deleteMediaByUrl(url) : false))
      );
      return NextResponse.json({
        message: "Food deleted successfully",
        cleanupPending: cleanup.some(Boolean),
      });
    } catch (error) {
      console.error("Delete food error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "menu", action: "delete" }
);
