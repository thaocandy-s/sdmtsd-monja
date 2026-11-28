import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { normalizeScope } from "@/lib/ordering";
import { cleanupMediaByUrl } from "@/lib/media-lifecycle";

export const PUT = withAuthParams(
  async (request: NextRequest, { params }) => {
    try {
      const { name, slug, isActive } = await request.json();
      if (!name || !slug)
        return NextResponse.json({ message: "Name and slug are required" }, { status: 400 });
      const existing = await prisma.tourCategory.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Category not found" }, { status: 404 });
      const duplicate = await prisma.tourCategory.findFirst({
        where: { slug, id: { not: params.id } },
      });
      if (duplicate) return NextResponse.json({ message: "Slug already exists" }, { status: 400 });
      const category = await prisma.tourCategory.update({
        where: { id: params.id },
        data: { name, slug, ...(isActive === undefined ? {} : { isActive }) },
      });
      return NextResponse.json({ data: category });
    } catch (error) {
      console.error("Update tour category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "tourist", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const placeCount = await prisma.tourPlace.count({
        where: { categoryId: params.id, deletedAt: null },
      });
      if (placeCount > 0) {
        return NextResponse.json(
          {
            message: `Cannot delete: category still has ${placeCount} place(s). Move or delete them first.`,
          },
          { status: 400 }
        );
      }
      // Purge soft-deleted places still referencing this category, then delete it
      const purged = await prisma.tourPlace.findMany({
        where: { categoryId: params.id, deletedAt: { not: null } },
        select: { imageUrl: true, images: true },
      });
      await prisma.$transaction([
        prisma.tourPlace.deleteMany({ where: { categoryId: params.id, deletedAt: { not: null } } }),
        prisma.tourCategory.delete({ where: { id: params.id } }),
      ]);
      const urls = new Set(
        purged
          .flatMap((item) => [item.imageUrl, ...item.images])
          .filter((url): url is string => Boolean(url))
      );
      const cleanup = await Promise.all(
        [...urls].map((url) => cleanupMediaByUrl(url, "category purge"))
      );
      await normalizeScope("tour-category");
      return NextResponse.json({
        message: "Category deleted",
        cleanupPending: cleanup.some((entry) => entry.pending),
      });
    } catch (error) {
      console.error("Delete tour category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "tourist", action: "delete" }
);
