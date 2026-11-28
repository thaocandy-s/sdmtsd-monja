import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth";
import { cleanupMediaByUrl } from "@/lib/media-lifecycle";

const MODELS: Record<string, { model: unknown; hasDeletedAt: boolean; hasPublished: boolean }> = {
  food: { model: prisma.food, hasDeletedAt: true, hasPublished: false },
  drink: { model: prisma.drink, hasDeletedAt: true, hasPublished: false },
  buffet: { model: prisma.buffetCourse, hasDeletedAt: true, hasPublished: false },
  tourist: { model: prisma.tourPlace, hasDeletedAt: true, hasPublished: true },
  faq: { model: prisma.faq, hasDeletedAt: true, hasPublished: true },
};

export const POST = withAuth(
  async (request: NextRequest) => {
    try {
      const body = await request.json();
      const { module, action, ids } = body;

      if (!module || !action || !ids || !Array.isArray(ids) || ids.length === 0) {
        return NextResponse.json(
          { message: "module, action, and ids are required" },
          { status: 400 }
        );
      }

      const config = MODELS[module];
      if (!config)
        return NextResponse.json({ message: `Unknown module: ${module}` }, { status: 400 });

      const model = config.model as { updateMany: (args: unknown) => Promise<{ count: number }> };
      let data: Record<string, unknown> = {};

      switch (action) {
        case "publish":
          if (config.hasPublished) data = { isPublished: true };
          else
            return NextResponse.json(
              { message: "Publish not supported for this module" },
              { status: 400 }
            );
          break;
        case "unpublish":
          if (config.hasPublished) data = { isPublished: false };
          else
            return NextResponse.json(
              { message: "Unpublish not supported for this module" },
              { status: 400 }
            );
          break;
        case "archive":
          return NextResponse.json(
            { message: "Archive not supported for this module" },
            { status: 400 }
          );
        case "delete": {
          const imageFields: Record<string, string[]> = {
            food: ["imageUrl", "images"],
            drink: ["imageUrl", "images"],
            buffet: ["imageUrl", "images"],
            tourist: ["imageUrl", "images"],
          };
          const urls = new Set<string>();
          if (imageFields[module]) {
            const rows = await (config.model as any).findMany({
              where: { id: { in: ids } },
              select: Object.fromEntries(imageFields[module].map((field) => [field, true])),
            });
            for (const row of rows)
              for (const field of imageFields[module]) {
                const value = row[field];
                if (typeof value === "string") urls.add(value);
                if (Array.isArray(value))
                  value.forEach((url) => typeof url === "string" && urls.add(url));
              }
          }
          const deleteModel = config.model as {
            deleteMany: (args: unknown) => Promise<{ count: number }>;
          };
          const result = await deleteModel.deleteMany({ where: { id: { in: ids } } });
          const cleanup = await Promise.all(
            [...urls].map((url) => cleanupMediaByUrl(url, "bulk content deletion"))
          );
          return NextResponse.json({
            data: { affected: result.count },
            cleanupPending: cleanup.some((entry) => entry.pending),
          });
        }
        default:
          return NextResponse.json({ message: `Unknown action: ${action}` }, { status: 400 });
      }

      const result = await model.updateMany({ where: { id: { in: ids } }, data });
      return NextResponse.json({ data: { affected: result.count } });
    } catch (error) {
      console.error("Bulk action error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "bulkActions", action: "update" }
);
