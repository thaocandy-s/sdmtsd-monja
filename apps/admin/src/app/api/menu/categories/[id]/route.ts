import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { normalizeScope } from "@/lib/ordering";
import { cleanupMediaByUrl } from "@/lib/media-lifecycle";

// PUT /api/menu/categories/[id] - Update food category
export const PUT = withAuthParams(
  async (request: NextRequest, { params }) => {
    try {
      const { name, slug, isActive } = await request.json();
      if (!name || !slug) {
        return NextResponse.json({ message: "Name and slug are required" }, { status: 400 });
      }
      const existing = await prisma.foodCategory.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Category not found" }, { status: 404 });
      const duplicate = await prisma.foodCategory.findFirst({
        where: { slug, id: { not: params.id } },
      });
      if (duplicate)
        return NextResponse.json({ message: "カテゴリー名が既に存在します" }, { status: 400 });

      const category = await prisma.foodCategory.update({
        where: { id: params.id },
        data: {
          name,
          slug,
          ...(isActive === undefined ? {} : { isActive }),
        },
      });
      return NextResponse.json({ data: category });
    } catch (error) {
      console.error("Update food category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "menu", action: "update" }
);

// DELETE /api/menu/categories/[id] - Soft delete food category
export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.foodCategory.findUnique({
        where: { id: params.id },
      });
      if (!existing) {
        return NextResponse.json({ message: "Category not found" }, { status: 404 });
      }

      const foodCount = await prisma.food.count({
        where: { categoryId: params.id, deletedAt: null },
      });
      if (foodCount > 0) {
        return NextResponse.json(
          {
            message: `Cannot delete: category still has ${foodCount} food item(s). Move or delete them first.`,
          },
          { status: 400 }
        );
      }

      // Purge soft-deleted foods still referencing this category, then delete it
      const purged = await prisma.food.findMany({
        where: { categoryId: params.id, deletedAt: { not: null } },
        select: { imageUrl: true, images: true },
      });
      await prisma.$transaction([
        prisma.food.deleteMany({ where: { categoryId: params.id, deletedAt: { not: null } } }),
        prisma.foodCategory.delete({ where: { id: params.id } }),
      ]);
      const urls = new Set(
        purged
          .flatMap((item) => [item.imageUrl, ...item.images])
          .filter((url): url is string => Boolean(url))
      );
      const cleanup = await Promise.all(
        [...urls].map((url) => cleanupMediaByUrl(url, "category purge"))
      );
      await normalizeScope("food-category");

      return NextResponse.json({
        message: "Category deleted successfully",
        cleanupPending: cleanup.some((entry) => entry.pending),
      });
    } catch (error) {
      console.error("Delete food category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "menu", action: "delete" }
);
