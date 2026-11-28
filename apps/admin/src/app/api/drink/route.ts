import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth";
import { drinkCreateSchema } from "@/lib/validation";
import { createOrdered } from "@/lib/ordering";

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = { deletedAt: null };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    if (category) where.category = { slug: category };

    const [drinks, total, categories] = await Promise.all([
      prisma.drink.findMany({
        where,
        skip,
        take: limit,
        include: { category: true },
        orderBy: [{ isPopular: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.drink.count({ where }),
      prisma.drinkCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);

    return NextResponse.json({
      data: drinks,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      categories,
    });
  } catch (error) {
    console.error("Get drinks error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
});

export const POST = withAuth(
  async (request: NextRequest) => {
    try {
      const body = await request.json();
      const parsed = drinkCreateSchema.safeParse(body);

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
        originalPrice,
        categoryId,
        imageUrl,
        images,
        isPopular,
        isRecommended,
        position,
      } = parsed.data;

      const existing = await prisma.drink.findUnique({ where: { slug } });
      if (existing)
        return NextResponse.json({ message: "メニュー名が既に存在します" }, { status: 400 });

      const drink = await createOrdered("drink", categoryId, position, (tx, sortOrder) =>
        tx.drink.create({
          data: {
            name,
            slug,
            description,
            price,
            originalPrice,
            categoryId,
            imageUrl,
            images: images || [],
            isPopular: isPopular || false,
            isRecommended: isRecommended || false,
            sortOrder,
          },
          include: { category: true },
        })
      );
      return NextResponse.json({ data: drink }, { status: 201 });
    } catch (error) {
      console.error("Create drink error:", error);
      const message = error instanceof Error ? error.message : "Internal server error";
      return NextResponse.json({ message }, { status: 500 });
    }
  },
  { module: "drink", action: "create" }
);
