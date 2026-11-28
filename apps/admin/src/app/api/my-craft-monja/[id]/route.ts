import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuthParams } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  imageUrl: z.string().min(1),
  caption: z.string().trim().min(1).max(1000),
  customerName: z.string().trim().max(100).nullish(),
  photographedAt: z.string().nullish(),
  isPublished: z.boolean(),
});

export const PUT = withAuthParams(
  async (request, { params }) => {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Invalid input" }, { status: 400 });
    const data = await prisma.customerMonjaPhoto.update({
      where: { id: params.id },
      data: {
        ...parsed.data,
        customerName: parsed.data.customerName || null,
        photographedAt: parsed.data.photographedAt ? new Date(parsed.data.photographedAt) : null,
      },
    });
    return NextResponse.json({ data });
  },
  { module: "monjaGallery", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    await prisma.customerMonjaPhoto.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return NextResponse.json({ message: "Deleted" });
  },
  { module: "monjaGallery", action: "delete" }
);
