import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { deleteMediaByUrl } from "@/lib/supabase";
import { normalizeScope, updateOrdered } from "@/lib/ordering";
import { positionValue } from "@/lib/validation";

export const PUT = withAuthParams(
  async (request, { params }) => {
    try {
      const body = await request.json();
      const existing = await prisma.event.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Event not found" }, { status: 404 });

      const position = positionValue.parse(body.position);
      delete body.position;
      delete body.sortOrder;

      const event = await updateOrdered("event", params.id, { position }, (tx) =>
        tx.event.update({
          where: { id: params.id },
          data: {
            ...body,
            startDate: body.startDate ? new Date(body.startDate) : undefined,
            endDate: body.endDate ? new Date(body.endDate) : undefined,
          },
        })
      );
      const cleanup =
        body.imageUrl !== undefined && body.imageUrl !== existing.imageUrl
          ? await deleteMediaByUrl(existing.imageUrl)
          : false;
      return NextResponse.json({ data: event, cleanupPending: cleanup });
    } catch (error) {
      console.error("Update event error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "home", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const existing = await prisma.event.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Event not found" }, { status: 404 });

      await prisma.event.delete({ where: { id: params.id } });
      await normalizeScope("event");
      const cleanupPending = existing.imageUrl ? await deleteMediaByUrl(existing.imageUrl) : false;
      return NextResponse.json({ message: "Event deleted successfully", cleanupPending });
    } catch (error) {
      console.error("Delete event error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "home", action: "delete" }
);
