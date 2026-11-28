import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { normalizeScope } from "@/lib/ordering";
import { cleanupMediaByUrl } from "@/lib/media-lifecycle";

export const PUT = withAuthParams(
  async (request: NextRequest, { params }) => {
    try {
      const { name, slug, description, isActive } = await request.json();
      if (!name || !slug)
        return NextResponse.json({ message: "Name and slug are required" }, { status: 400 });
      const existing = await prisma.drinkCategory.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Category not found" }, { status: 404 });
      const duplicate = await prisma.drinkCategory.findFirst({
        where: { slug, id: { not: params.id } },
      });
      if (duplicate)
        return NextResponse.json({ message: "カテゴリー名が既に存在します" }, { status: 400 });
      const category = await prisma.drinkCategory.update({
        where: { id: params.id },
        data: {
          name,
          slug,
          description: description || null,
          ...(isActive === undefined ? {} : { isActive }),
        },
      });
      return NextResponse.json({ data: category });
    } catch (error) {
      console.error("Update drink category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "drink", action: "update" }
);

// DELETE /api/drink/categories/[id] - Delete drink category
export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.drinkCategory.findUnique({
        where: { id: params.id },
      });
      if (!existing) {
        return NextResponse.json({ message: "Category not found" }, { status: 404 });
      }

      const drinkCount = await prisma.drink.count({
        where: { categoryId: params.id, deletedAt: null },
      });
      if (drinkCount > 0) {
        return NextResponse.json(
          {
            message: `Cannot delete: category still has ${drinkCount} drink(s). Move or delete them first.`,
          },
          { status: 400 }
        );
      }

      // Purge soft-deleted drinks still referencing this category, then delete it
      const purged = await prisma.drink.findMany({
        where: { categoryId: params.id, deletedAt: { not: null } },
        select: { imageUrl: true, images: true },
      });
      await prisma.$transaction([
        prisma.drink.deleteMany({ where: { categoryId: params.id, deletedAt: { not: null } } }),
        prisma.drinkCategory.delete({ where: { id: params.id } }),
      ]);
      const urls = new Set(
        purged
          .flatMap((item) => [item.imageUrl, ...item.images])
          .filter((url): url is string => Boolean(url))
      );
      const cleanup = await Promise.all(
        [...urls].map((url) => cleanupMediaByUrl(url, "category purge"))
      );
      await normalizeScope("drink-category");

      return NextResponse.json({
        message: "Category deleted successfully",
        cleanupPending: cleanup.some((entry) => entry.pending),
      });
    } catch (error) {
      console.error("Delete drink category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "drink", action: "delete" }
);
