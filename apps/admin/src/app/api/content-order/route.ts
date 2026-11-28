import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorize, withAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  type: z.literal("monja"),
  orderedIds: z.array(z.string().uuid()).min(1).max(500),
});

export const POST = withAuth(async (request: NextRequest, { user }) => {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid order" }, { status: 400 });
  if (!authorize(user, "monjaGallery", "update")) {
    return NextResponse.json({ message: "Forbidden: insufficient permissions" }, { status: 403 });
  }
  await prisma.$transaction(
    parsed.data.orderedIds.map((id, index) =>
      prisma.customerMonjaPhoto.update({ where: { id }, data: { sortOrder: index + 1 } })
    )
  );
  return NextResponse.json({ message: "Order updated" });
});
