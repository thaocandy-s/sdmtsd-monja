"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";
import { showApiErrorToast, showSuccessToast, toastMessages } from "@/lib/toast";
import { FormError } from "@/shared/components/form-error";
import { SortableList, OrderBadge } from "@/shared/components/sortable-list";
import { FaqCategory } from "./types";
import { toSlug } from "@resto-hub/utils";

interface FaqCategoryListProps {
  categories: FaqCategory[];
  onDelete: (id: string) => void;
  onDataChange: () => void;
  onReorder: (orderedIds: string[]) => void;
  getHighlightProps: (id: string) => { "data-highlight-id": string; className: string };
}

export function FaqCategoryList({
  categories,
  onDelete,
  onDataChange,
  onReorder,
  getHighlightProps,
}: FaqCategoryListProps) {
  const t = useTranslations("faq");
  const tc = useTranslations("common");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const startEditing = (category: FaqCategory) => {
    setEditingId(category.id);
    setName(category.name);
    setError("");
  };

  const saveCategory = async (event: React.FormEvent<HTMLFormElement>, category: FaqCategory) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await api.put(`/api/faq/categories/${category.id}`, { name, slug: toSlug(name) });
      setEditingId(null);
      onDataChange();
      showSuccessToast(toastMessages.updated);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Save failed");
      showApiErrorToast(cause, toastMessages.updateFailed);
    } finally {
      setIsSaving(false);
    }
  };

  if (categories.length === 0) {
    return (
      <div className="bg-background-secondary border border-border rounded-lg p-12 text-center">
        <p className="text-foreground-secondary">{t("noCategories")}</p>
      </div>
    );
  }

  return (
    <SortableList
      items={categories}
      onReorder={onReorder}
      className="space-y-3"
      renderItem={(c, index, handle) => {
        const hp = getHighlightProps(c.id);
        return (
          <div
            {...hp}
            className={`bg-background-secondary border border-border rounded-lg p-2.5 sm:p-3 flex items-center gap-2 sm:gap-3 ${hp.className}`}
          >
            {editingId === c.id ? (
              <form
                onSubmit={(event) => saveCategory(event, c)}
                className="flex-1 min-w-0 space-y-3"
              >
                <h3 className="font-semibold text-gold-400">{t("editCategory")}</h3>
                {error && <FormError message={error} />}
                <input
                  autoFocus
                  aria-label={t("nameLabel")}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold-500"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="bg-gold-500 hover:bg-gold-600 disabled:opacity-50 text-background px-4 py-1.5 rounded-lg text-sm font-medium"
                  >
                    {isSaving ? tc("saving") : tc("save")}
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => {
                      setEditingId(null);
                      setError("");
                    }}
                    className="bg-background-tertiary hover:bg-background border border-border text-foreground px-4 py-1.5 rounded-lg text-sm"
                  >
                    {tc("cancel")}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex min-w-0 flex-1 items-center justify-center gap-2 sm:justify-start sm:gap-3">
                  {handle}
                  <OrderBadge order={index + 1} />
                  <div className="min-w-0 flex-1 text-center sm:flex-none sm:text-left">
                    <h3 className="font-medium text-sm sm:text-base text-foreground whitespace-normal [overflow-wrap:anywhere]">
                      {c.name}
                    </h3>
                  </div>
                </div>
                <div className="flex shrink-0 items-center">
                  <button
                    onClick={() => startEditing(c)}
                    aria-label={tc("edit")}
                    title={tc("edit")}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-gold-500/40 bg-gold-500/10 text-gold-300 hover:bg-gold-500/20 transition-colors"
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </button>
                </div>
                <div className="flex shrink-0 items-center">
                  <button
                    onClick={() => onDelete(c.id)}
                    aria-label={tc("delete")}
                    title={tc("delete")}
                    className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        );
      }}
    />
  );
}
