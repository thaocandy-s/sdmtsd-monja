"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast, toastMessages } from "@/lib/toast";
import { ConfirmModal } from "@/shared/components/confirm-modal";
import { useReorder } from "@/shared/hooks/use-reorder";
import { useHighlightNew } from "@/shared/hooks/use-highlight-new";
import { FaqItem, FaqCategory, FaqForm, emptyFaq } from "./_components/types";
import { FaqItemList } from "./_components/FaqItemList";
import { FaqCategoryList } from "./_components/FaqCategoryList";
import { FaqItemFormModal } from "./_components/FaqItemFormModal";
import { FaqCategoryFormModal } from "./_components/FaqCategoryFormModal";

export default function FaqPage() {
  const t = useTranslations("faq");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<"items" | "categories">("items");
  const [search, setSearch] = useState("");

  // Modal State
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [faqForm, setFaqForm] = useState<FaqForm>(emptyFaq);
  const [formError, setFormError] = useState("");

  // Delete Confirm State
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "items" | "categories";
    id: string;
  } | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const itemsQuery = useQuery({
    queryKey: ["faqs"],
    queryFn: () => api.get<{ data: FaqItem[] }>("/api/faq"),
  });

  const categoriesQuery = useQuery({
    queryKey: ["faq-categories"],
    queryFn: () => api.get<{ data: FaqCategory[] }>("/api/faq/categories"),
    staleTime: 30 * 60 * 1000,
  });

  const items = itemsQuery.data?.data ?? [];
  const categories = categoriesQuery.data?.data ?? [];
  const loading = itemsQuery.isPending || categoriesQuery.isPending;
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredItems = normalizedSearch
    ? items.filter((item) =>
        [item.question, item.answer, item.category?.name]
          .filter(Boolean)
          .some((value) => value!.toLocaleLowerCase().includes(normalizedSearch))
      )
    : items;

  const highlight = useHighlightNew();

  const { reorder: reorderItems } = useReorder<FaqItem>({
    module: "faq",
    queryKey: ["faqs"],
    selectItems: (data) => (data as { data: FaqItem[] }).data,
    applyItems: (data, next) => ({ ...(data as object), data: next }),
    getId: (item) => item.id,
  });

  const { reorder: reorderCategories } = useReorder<FaqCategory>({
    module: "faq-category",
    queryKey: ["faq-categories"],
    selectItems: (data) => (data as { data: FaqCategory[] }).data,
    applyItems: (data, next) => ({ ...(data as object), data: next }),
    getId: (item) => item.id,
  });

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    try {
      if (editingId) {
        await api.put(`/api/faq/${editingId}`, faqForm);
      } else {
        const created = await api.post<{ data: FaqItem }>("/api/faq", faqForm);
        highlight.flash(created.data.id);
      }
      setShowFaqModal(false);
      setEditingId(null);
      setFaqForm(emptyFaq);
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      showSuccessToast(editingId ? tc("saved") : tc("created"));
    } catch (error) {
      console.error("Save error:", error);
      setFormError(error instanceof Error ? error.message : "Save failed");
      showApiErrorToast(error, toastMessages.saveFailed);
    }
  };

  const handleEditFaq = (item: FaqItem) => {
    setEditingId(item.id);
    setFormError("");
    setFaqForm({
      question: item.question,
      answer: item.answer,
      position: "",
      isPublished: item.isPublished,
      categoryId: item.category?.id || "",
    });
    setShowFaqModal(true);
  };

  const handleDeleteTrigger = (type: "items" | "categories", id: string) => {
    setDeleteError("");
    setDeleteTarget({ type, id });
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError("");
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "items") {
        await api.delete(`/api/faq/${deleteTarget.id}`);
        queryClient.invalidateQueries({ queryKey: ["faqs"] });
      } else {
        await api.delete(`/api/faq/categories/${deleteTarget.id}`);
        queryClient.invalidateQueries({ queryKey: ["faq-categories"] });
        queryClient.invalidateQueries({ queryKey: ["faqs"] });
      }
      setDeleteTarget(null);
      showSuccessToast(toastMessages.deleted);
    } catch (error) {
      console.error("Delete error:", error);
      setDeleteError(error instanceof Error ? error.message : "Delete failed");
      showApiErrorToast(error, toastMessages.deleteFailed);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>
          <p className="text-foreground-secondary mt-1">{t("subtitle")}</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setFormError("");
            if (tab === "items") {
              setFaqForm(emptyFaq);
              setShowFaqModal(true);
            } else {
              setFormError("");
              setShowCatModal(true);
            }
          }}
          className="bg-gold-500 hover:bg-gold-600 text-background px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + {tab === "items" ? t("addFaq") : t("addCategory")}
        </button>
      </header>

      <div className="flex gap-4 mb-6 border-b border-border">
        <button
          onClick={() => setTab("items")}
          className={`pb-3 px-1 font-medium transition-colors ${
            tab === "items"
              ? "text-gold-500 border-b-2 border-gold-500"
              : "text-foreground-secondary hover:text-foreground"
          }`}
        >
          {t("questionsTab")} ({items.length})
        </button>
        <button
          onClick={() => setTab("categories")}
          className={`pb-3 px-1 font-medium transition-colors ${
            tab === "categories"
              ? "text-gold-500 border-b-2 border-gold-500"
              : "text-foreground-secondary hover:text-foreground"
          }`}
        >
          {t("categoriesTab")} ({categories.length})
        </button>
      </div>

      {tab === "items" && (
        <div className="mb-5">
          <div className="relative max-w-xl">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-lg border border-border bg-background-secondary px-4 py-2.5 pr-20 text-foreground focus:border-gold-500 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gold-400"
              >
                {tc("close")}
              </button>
            )}
          </div>
          {normalizedSearch && (
            <p className="mt-2 text-xs text-foreground-secondary">{t("clearSearchToReorder")}</p>
          )}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-background-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      ) : tab === "items" ? (
        <FaqItemList
          items={filteredItems}
          onEdit={handleEditFaq}
          onDelete={(id) => handleDeleteTrigger("items", id)}
          onReorder={normalizedSearch ? undefined : (orderedIds) => reorderItems(orderedIds)}
          isFiltering={Boolean(normalizedSearch)}
          getHighlightProps={highlight.getHighlightProps}
        />
      ) : (
        <FaqCategoryList
          categories={categories}
          onDelete={(id) => handleDeleteTrigger("categories", id)}
          onDataChange={() => {
            queryClient.invalidateQueries({ queryKey: ["faq-categories"] });
            queryClient.invalidateQueries({ queryKey: ["faqs"] });
          }}
          onReorder={reorderCategories}
          getHighlightProps={highlight.getHighlightProps}
        />
      )}

      <FaqItemFormModal
        isOpen={showFaqModal}
        editingId={editingId}
        form={faqForm}
        categories={categories}
        error={formError}
        setForm={setFaqForm}
        onClose={() => {
          setShowFaqModal(false);
          setEditingId(null);
          setFormError("");
        }}
        onSubmit={handleFaqSubmit}
      />

      <FaqCategoryFormModal
        isOpen={showCatModal}
        onClose={() => {
          setShowCatModal(false);
          setFormError("");
        }}
        onCreated={(id) => {
          highlight.flash(id);
          queryClient.invalidateQueries({ queryKey: ["faq-categories"] });
          queryClient.invalidateQueries({ queryKey: ["faqs"] });
        }}
      />

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title={tc("delete")}
        message={t("deleteConfirm")}
        error={deleteError}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
