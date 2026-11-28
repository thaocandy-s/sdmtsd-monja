import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuthParams } from "@/lib/auth";
import { normalizeScope } from "@/lib/ordering";

export const PUT = withAuthParams(
  async (request: NextRequest, { params }) => {
    try {
      const { name, slug, isActive } = await request.json();
      if (!name || !slug)
        return NextResponse.json({ message: "Name and slug are required" }, { status: 400 });
      const existing = await prisma.faqCategory.findUnique({ where: { id: params.id } });
      if (!existing) return NextResponse.json({ message: "Category not found" }, { status: 404 });
      const duplicate = await prisma.faqCategory.findFirst({
        where: { slug, id: { not: params.id } },
      });
      if (duplicate) return NextResponse.json({ message: "Slug already exists" }, { status: 400 });
      const category = await prisma.faqCategory.update({
        where: { id: params.id },
        data: { name, slug, ...(isActive === undefined ? {} : { isActive }) },
      });
      return NextResponse.json({ data: category });
    } catch (error) {
      console.error("Update FAQ category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "faq", action: "update" }
);

export const DELETE = withAuthParams(
  async (_request, { params }) => {
    try {
      const faqCount = await prisma.faq.count({
        where: { categoryId: params.id, deletedAt: null },
      });
      if (faqCount > 0) {
        return NextResponse.json(
          {
            message: `Cannot delete: category still has ${faqCount} FAQ(s). Move or delete them first.`,
          },
          { status: 400 }
        );
      }
      // Purge soft-deleted FAQs still referencing this category, then delete it
      await prisma.$transaction([
        prisma.faq.deleteMany({ where: { categoryId: params.id, deletedAt: { not: null } } }),
        prisma.faqCategory.delete({ where: { id: params.id } }),
      ]);
      await normalizeScope("faq-category");
      return NextResponse.json({ message: "Category deleted" });
    } catch (error) {
      console.error("Delete FAQ category error:", error);
      return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
  },
  { module: "faq", action: "delete" }
);
