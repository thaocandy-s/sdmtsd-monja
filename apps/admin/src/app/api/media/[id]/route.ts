import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { deleteMediaFromLibrary } from "@/lib/media-lifecycle";

export const PUT = withAuthParams(
  async (request, { params }) => {
    try {
      const body = await request.json();
      const media = await prisma.media.update({ where: { id: params.id }, data: body });
      return NextResponse.json({ data: media });
    } catch (error) {
      console.error("Update media error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "media", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const media = await prisma.media.findUnique({ where: { id: params.id } });
      if (!media) {
        return NextResponse.json({ message: "Media not found" }, { status: 404 });
      }

      const result = await deleteMediaFromLibrary(params.id);
      if (result.status === "referenced") {
        const usedBy = result.references
          .map((reference) => `${reference.type}: ${reference.label}`)
          .join(", ");
        return NextResponse.json(
          { message: `Ảnh vẫn đang được dùng bởi: ${usedBy}`, references: result.references },
          { status: 409 }
        );
      }
      if (result.status === "pending") {
        return NextResponse.json(
          { message: "Storage cleanup queued for retry", cleanupPending: true },
          { status: 202 }
        );
      }
      if (result.status === "missing")
        return NextResponse.json({ message: "Media not found" }, { status: 404 });
      return NextResponse.json({ message: "Media deleted" });
    } catch (error) {
      console.error("Delete media error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "media", action: "delete" }
);
