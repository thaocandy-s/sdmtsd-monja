import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const GET = withAuth(async () => {
  const data = await prisma.food.findMany({
    where: { isPopular: true, deletedAt: null },
    select: { id: true, name: true, imageUrl: true, popularSortOrder: true },
    orderBy: [{ popularSortOrder: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
  });
  return NextResponse.json({ data });
});

const schema = z.object({ orderedIds: z.array(z.string().uuid()).max(500) });

export const POST = withAuth(
  async (request: NextRequest) => {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Invalid order" }, { status: 400 });
    const current = await prisma.food.findMany({
      where: { isPopular: true, deletedAt: null },
      select: { id: true },
    });
    if (
      current.length !== parsed.data.orderedIds.length ||
      current.some((item) => !parsed.data.orderedIds.includes(item.id))
    ) {
      return NextResponse.json(
        { message: "Popular menu changed; reload and try again" },
        { status: 409 }
      );
    }
    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.food.update({ where: { id }, data: { popularSortOrder: index + 1 } })
      )
    );
    return NextResponse.json({ message: "Order updated" });
  },
  { module: "menu", action: "update" }
);
