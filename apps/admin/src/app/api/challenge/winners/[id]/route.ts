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
      const oldWinner = await prisma.katanukiWinner.findUnique({ where: { id: params.id } });
      if (!oldWinner) return NextResponse.json({ message: "Winner not found" }, { status: 404 });

      const { position: rawPosition, sortOrder: _sortOrder, ...fields } = body;
      const position = positionValue.parse(rawPosition);
      const data = {
        ...fields,
        ...(typeof fields.completedAt === "string"
          ? { completedAt: new Date(fields.completedAt) }
          : {}),
      };

      const winner = await updateOrdered("katanuki-winner", params.id, { position }, (tx) => {
        return tx.katanukiWinner.update({ where: { id: params.id }, data });
      });
      if (oldWinner.imageUrl && oldWinner.imageUrl !== data.imageUrl) {
        await deleteMediaByUrl(oldWinner.imageUrl);
      }
      return NextResponse.json({ data: winner });
    } catch (error) {
      console.error("Update winner error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "challenge", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const winner = await prisma.katanukiWinner.findUnique({ where: { id: params.id } });
      await prisma.katanukiWinner.delete({ where: { id: params.id } });
      await normalizeScope("katanuki-winner");
      const cleanupPending = winner?.imageUrl ? await deleteMediaByUrl(winner.imageUrl) : false;
      return NextResponse.json({ message: "Winner deleted", cleanupPending });
    } catch (error) {
      console.error("Delete winner error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "challenge", action: "delete" }
);
