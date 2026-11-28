import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { deleteMediaByUrl } from "@/lib/supabase";
import { normalizeScope, updateOrdered } from "@/lib/ordering";
import { positionValue } from "@/lib/validation";
import { z } from "zod";

const archiveSchema = z.discriminatedUnion("archived", [
  z.object({ archived: z.literal(true), description: z.string().trim().max(3000) }),
  z.object({ archived: z.literal(false) }),
]);

export const PATCH = withAuthParams(
  async (request, { params }) => {
    const parsed = archiveSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json({ message: "Invalid archive request" }, { status: 400 });
    const change = parsed.data;
    const result = await prisma.heroBanner.updateMany({
      where: { id: params.id, archivedAt: change.archived ? null : { not: null } },
      data: change.archived
        ? {
            archivedAt: new Date(),
            archiveDescription: change.description || null,
            isActive: false,
          }
        : { archivedAt: null, isActive: true },
    });
    if (!result.count)
      return NextResponse.json(
        { message: "Banner status changed. Refresh and retry." },
        { status: 409 }
      );
    return NextResponse.json({ success: true });
  },
  { module: "home", action: "update" }
);

export const PUT = withAuthParams(
  async (request, { params }) => {
    try {
      const body = await request.json();
      const existing = await prisma.heroBanner.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Banner not found" }, { status: 404 });

      // sortOrder is system-managed; only an explicit position may move items.
      const position = positionValue.parse(body.position);
      delete body.position;
      delete body.sortOrder;

      const banner = await updateOrdered("banner", params.id, { position }, (tx) =>
        tx.heroBanner.update({
          where: { id: params.id },
          data: {
            ...body,
            startDate: body.startDate ? new Date(body.startDate) : null,
            endDate: body.endDate ? new Date(body.endDate) : null,
          },
        })
      );
      const cleanupPending =
        body.imageUrl !== undefined && body.imageUrl !== existing.imageUrl
          ? await deleteMediaByUrl(existing.imageUrl)
          : false;
      const cleanupMobilePending =
        body.mobileImageUrl !== undefined && body.mobileImageUrl !== existing.mobileImageUrl
          ? await deleteMediaByUrl(existing.mobileImageUrl)
          : false;
      return NextResponse.json({
        data: banner,
        cleanupPending: cleanupPending || cleanupMobilePending,
      });
    } catch (error) {
      console.error("Update banner error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "home", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.heroBanner.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Banner not found" }, { status: 404 });

      await prisma.heroBanner.delete({ where: { id: params.id } });
      await normalizeScope("banner");
      const cleanupPending = await Promise.all(
        [existing.imageUrl, existing.mobileImageUrl].map((url) =>
          url ? deleteMediaByUrl(url) : false
        )
      );
      return NextResponse.json({
        message: "Banner deleted successfully",
        cleanupPending: cleanupPending.some(Boolean),
      });
    } catch (error) {
      console.error("Delete banner error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "home", action: "delete" }
);
