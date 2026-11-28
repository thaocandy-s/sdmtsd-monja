import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { deleteMediaByUrl } from "@/lib/supabase";
import { drinkUpdateSchema } from "@/lib/validation";
import { normalizeScope, updateOrdered } from "@/lib/ordering";

export const GET = withAuthParams(async (_request, { params }) => {
  try {
    const drink = await prisma.drink.findUnique({
      where: { id: params.id },
      include: { category: true },
    });
    if (!drink) return NextResponse.json({ message: "Drink not found" }, { status: 404 });
    return NextResponse.json({ data: drink });
  } catch (error) {
    console.error("Get drink error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
});

export const PUT = withAuthParams(
  async (request, { params }) => {
    try {
      const body = await request.json();
      const parsed = drinkUpdateSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { message: "Invalid input", errors: parsed.error.flatten().fieldErrors },
          { status: 400 }
        );
      }

      const { position, ...data } = parsed.data;
      const existing = await prisma.drink.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Drink not found" }, { status: 404 });

      if (data.slug && data.slug !== existing.slug) {
        const slugExists = await prisma.drink.findUnique({ where: { slug: data.slug } });
        if (slugExists)
          return NextResponse.json({ message: "メニュー名が既に存在します" }, { status: 400 });
      }

      const drink = await updateOrdered(
        "drink",
        params.id,
        {
          previousScope: existing.categoryId,
          nextScope: data.categoryId ?? existing.categoryId,
          position,
        },
        (tx, resolvedSortOrder) =>
          tx.drink.update({
            where: { id: params.id },
            data: {
              ...data,
              ...(resolvedSortOrder !== undefined ? { sortOrder: resolvedSortOrder } : {}),
            },
            include: { category: true },
          })
      );

      // DB updated successfully — now it is safe to remove the replaced image
      const removedUrls = new Set<string>();
      if (data.imageUrl !== undefined && data.imageUrl !== existing.imageUrl && existing.imageUrl)
        removedUrls.add(existing.imageUrl);
      const nextImages = data.images;
      if (Array.isArray(nextImages))
        existing.images
          .filter((url) => !nextImages.includes(url))
          .forEach((url) => removedUrls.add(url));
      const cleanupPending = (
        await Promise.all([...removedUrls].map((url) => deleteMediaByUrl(url)))
      ).some(Boolean);

      return NextResponse.json({ data: drink, cleanupPending });
    } catch (error) {
      console.error("Update drink error:", error);
      const message = error instanceof Error ? error.message : "Internal server error";
      return NextResponse.json({ message }, { status: 500 });
    }
  },
  { module: "drink", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.drink.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Drink not found" }, { status: 404 });
      // Hard delete from database
      await prisma.drink.delete({ where: { id: params.id } });
      await normalizeScope("drink", existing.categoryId);
      const cleanup = await Promise.all(
        [existing.imageUrl, ...existing.images].map((url) => (url ? deleteMediaByUrl(url) : false))
      );
      return NextResponse.json({
        message: "Drink deleted successfully",
        cleanupPending: cleanup.some(Boolean),
      });
    } catch (error) {
      console.error("Delete drink error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "drink", action: "delete" }
);
