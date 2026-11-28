import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast, toastMessages } from "@/lib/toast";
import { ConfirmModal } from "@/shared/components/confirm-modal";
import { FormModal } from "@/shared/components/form-modal";
import { FormError } from "@/shared/components/form-error";
import { AdvancedSection, PositionField } from "@/shared/components/advanced-section";
import { SortableList, OrderBadge } from "@/shared/components/sortable-list";
import { Category, CategoryFormData, emptyCategoryForm, toSlug } from "./types";

interface CategoryManagerModalProps {
  isOpen: boolean;
  categories: Category[];
  onClose: () => void;
  onDataChange: () => void;
  onReorder?: (orderedIds: string[]) => void;
  getHighlightProps?: (id: string) => { "data-highlight-id": string; className: string };
}

export function CategoryManagerModal({
  isOpen,
  categories,
  onClose,
  onDataChange,
  onReorder,
  getHighlightProps,
}: CategoryManagerModalProps) {
  const t = useTranslations("foodMenu");
  const tc = useTranslations("common");
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState<CategoryFormData>(emptyCategoryForm);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      if (editingCategoryId) {
        await api.put(`/api/menu/categories/${editingCategoryId}`, catForm);
      } else {
        await api.post("/api/menu/categories", catForm);
      }
      setIsAddingCat(false);
      setEditingCategoryId(null);
      setCatForm(emptyCategoryForm);
      onDataChange();
      showSuccessToast(editingCategoryId ? toastMessages.updated : toastMessages.created);
    } catch (error) {
      console.error("Save food category error:", error);
      setError(error instanceof Error ? error.message : "Save failed");
      showApiErrorToast(error, toastMessages.saveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCatDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleCatEdit = (category: Category) => {
    setEditingCategoryId(category.id);
    setCatForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      position: "",
    });
    setIsAddingCat(true);
    setError("");
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    setError("");
    setIsDeleting(true);
    try {
      await api.delete(`/api/menu/categories/${deleteConfirmId}`);
      onDataChange();
      showSuccessToast(toastMessages.deleted);
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Delete food category error:", error);
      setError(error instanceof Error ? error.message : "Delete failed");
      showApiErrorToast(error, toastMessages.deleteFailed);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    setIsAddingCat(false);
    setEditingCategoryId(null);
    setCatForm(emptyCategoryForm);
    setError("");
    onClose();
  };

  return (
    <>
      <FormModal
        isOpen={isOpen}
        title={t("categoriesTitle")}
        description={t("categoriesSubtitle")}
        onClose={handleClose}
        showFooter={false}
        contentClassName="bg-background-secondary border border-border rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6"
        headerClassName="flex items-center justify-between border-b border-border pb-4"
      >
        {/* Category Form */}
        {isAddingCat && !editingCategoryId ? (
          <form
            onSubmit={handleCatSubmit}
            className="bg-background border border-border rounded-lg p-4 space-y-4"
          >
            <h4 className="font-semibold text-gold-400">{t("addCategory")}</h4>
            {error && <FormError message={error} />}
            <div>
              <label className="block text-xs text-foreground-secondary mb-1">
                {t("nameLabel")} <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={catForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCatForm({ ...catForm, name, slug: toSlug(name) });
                }}
                required
                className="w-full bg-background-secondary border border-border rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-gold-500"
              />
            </div>

            <AdvancedSection title={tc("advancedOptions")}>
              <PositionField
                value={catForm.position}
                onChange={(v) => setCatForm({ ...catForm, position: v })}
                label={tc("positionLabel")}
                hint={tc("positionHint")}
              />
            </AdvancedSection>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="bg-gold-500 hover:bg-gold-600 disabled:opacity-50 text-background px-4 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                {isSaving && (
                  <svg
                    className="animate-spin h-3.5 w-3.5 text-background"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                )}
                {editingCategoryId ? tc("save") : tc("add")}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setIsAddingCat(false);
                  setEditingCategoryId(null);
                  setCatForm(emptyCategoryForm);
                }}
                className="bg-background-tertiary hover:bg-background border border-border text-foreground px-4 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                {tc("cancel")}
              </button>
            </div>
          </form>
        ) : !isAddingCat ? (
          <button
            onClick={() => {
              setIsAddingCat(true);
              setCatForm(emptyCategoryForm);
              setError("");
            }}
            className="w-full py-2 border border-dashed border-gold-500/50 hover:border-gold-500 text-gold-400 rounded-lg text-sm font-medium transition-colors text-center"
          >
            + {t("addCategory")}
          </button>
        ) : null}

        {/* Category List (drag & drop to reorder) */}
        {!isAddingCat && error && <FormError message={error} />}
        <SortableList
          items={categories}
          onReorder={onReorder ?? (() => {})}
          className="space-y-2"
          renderItem={(cat, index, handle) => {
            const hp = getHighlightProps?.(cat.id) ?? {
              "data-highlight-id": cat.id,
              className: "",
            };
            return (
              <div
                {...hp}
                className={`bg-background border border-border rounded-lg p-2.5 sm:p-3 flex items-center gap-2 sm:gap-3 ${hp.className}`}
              >
                {editingCategoryId === cat.id ? (
                  <form
                    onSubmit={handleCatSubmit}
                    className="flex-1 min-w-0 bg-background border border-gold-500/40 rounded-lg p-3 space-y-3"
                  >
                    <h4 className="font-semibold text-gold-400">{t("editCategory")}</h4>
                    {error && <FormError message={error} />}
                    <div>
                      <label className="block text-xs text-foreground-secondary mb-1">
                        {t("nameLabel")} <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={catForm.name}
                        onChange={(e) => {
                          const name = e.target.value;
                          setCatForm({ ...catForm, name, slug: toSlug(name) });
                        }}
                        required
                        className="w-full bg-background-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold-500"
                      />
                    </div>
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
                          setIsAddingCat(false);
                          setEditingCategoryId(null);
                          setCatForm(emptyCategoryForm);
                          setError("");
                        }}
                        className="bg-background-tertiary hover:bg-background border border-border text-foreground px-4 py-1.5 rounded-lg text-sm disabled:opacity-50"
                      >
                        {tc("cancel")}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex shrink-0 items-center">{handle}</div>
                    <div className="flex shrink-0 items-center">
                      <OrderBadge order={index + 1} />
                    </div>
                    <div className="min-w-0 flex-1 text-center sm:py-1 sm:text-left">
                      <div className="font-medium text-foreground whitespace-normal [overflow-wrap:anywhere] leading-snug text-sm sm:text-base">
                        {cat.name}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center">
                      <button
                        onClick={() => handleCatEdit(cat)}
                        aria-label={tc("edit")}
                        title={tc("edit")}
                        className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-gold-500/40 bg-gold-500/10 text-gold-300 hover:bg-gold-500/20 transition-colors"
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex shrink-0 items-center">
                      <button
                        onClick={() => handleCatDelete(cat.id)}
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
      </FormModal>
      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title={tc("delete")}
        message={t("deleteCategoryConfirm")}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </>
  );
}
