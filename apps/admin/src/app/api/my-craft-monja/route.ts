import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  imageUrl: z.string().min(1),
  caption: z.string().trim().min(1).max(1000),
  customerName: z.string().trim().max(100).nullish(),
  photographedAt: z.string().nullish(),
  isPublished: z.boolean().default(false),
});

export const GET = withAuth(async () => {
  const data = await prisma.customerMonjaPhoto.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ data });
});

export const POST = withAuth(
  async (request: NextRequest) => {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Invalid input" }, { status: 400 });
    const count = await prisma.customerMonjaPhoto.count({ where: { deletedAt: null } });
    const data = await prisma.customerMonjaPhoto.create({
      data: {
        ...parsed.data,
        customerName: parsed.data.customerName || null,
        photographedAt: parsed.data.photographedAt ? new Date(parsed.data.photographedAt) : null,
        sortOrder: count + 1,
      },
    });
    return NextResponse.json({ data }, { status: 201 });
  },
  { module: "monjaGallery", action: "create" }
);
