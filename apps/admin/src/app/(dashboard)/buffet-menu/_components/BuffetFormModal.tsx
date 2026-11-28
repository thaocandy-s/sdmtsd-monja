"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toSlug } from "@resto-hub/utils";
import { ImageUpload } from "@/shared/components/image-upload";
import { FormModal } from "@/shared/components/form-modal";
import { AdvancedSection, PositionField } from "@/shared/components/advanced-section";
import { BuffetFormData, MenuItemOption, CategoryOption } from "./types";

interface BuffetFormModalProps {
  isOpen: boolean;
  editingId: string | null;
  form: BuffetFormData;
  menuItems: MenuItemOption[];
  categories: CategoryOption[];
  setForm: React.Dispatch<React.SetStateAction<BuffetFormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  isSaving: boolean;
  error?: string;
}

export function BuffetFormModal({
  isOpen,
  editingId,
  form,
  menuItems,
  categories,
  setForm,
  onClose,
  onSubmit,
  imageFile,
  setImageFile,
  isSaving,
  error,
}: BuffetFormModalProps) {
  const t = useTranslations("buffetMenu");
  const tc = useTranslations("common");
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<"food" | "drink" | "category">(
    "food"
  );
  const [itemSearch, setItemSearch] = useState("");

  if (!isOpen) return null;

  const toggleIncludeItem = (name: string) => {
    const currentList = form.includes
      ? form.includes
          .split("\n")
          .map((i) => i.trim())
          .filter(Boolean)
      : [];
    const exists = currentList.includes(name);
    let newList: string[];
    if (exists) {
      newList = currentList.filter((item) => item !== name);
    } else {
      newList = [...currentList, name];
    }
    setForm({ ...form, includes: newList.join("\n") });
  };

  const currentIncludesArray = form.includes
    ? form.includes
        .split("\n")
        .map((i) => i.trim())
        .filter(Boolean)
    : [];

  const filteredMenuItems = menuItems.filter(
    (item) =>
      item.type === selectedCategoryTab &&
      item.name.toLowerCase().includes(itemSearch.toLowerCase())
  );

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(itemSearch.toLowerCase())
  );

  const displayItems = selectedCategoryTab === "category" ? filteredCategories : filteredMenuItems;

  return (
    <FormModal
      isOpen={isOpen}
      title={editingId ? t("editCourse") : t("addCourse")}
      onClose={onClose}
      onSubmit={onSubmit}
      error={error}
      isSaving={isSaving}
      submitLabel={editingId ? tc("save") : tc("add")}
      overlayClassName="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 sm:p-4"
      contentClassName="bg-background-secondary border border-border rounded-xl p-4 sm:p-6 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      footerClassName="flex gap-3 pt-2"
      submitClassName="flex-1 bg-gold-500 hover:bg-gold-600 text-background py-2.5 rounded-lg font-medium transition-colors min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed"
      cancelClassName="flex-1 bg-background-tertiary hover:bg-background text-foreground py-2.5 rounded-lg font-medium transition-colors min-h-[44px]"
      headerClassName="flex items-center justify-between mb-4 sm:mb-6 pb-3 border-b border-border/50"
      titleClassName="text-lg sm:text-xl font-bold text-foreground"
      closeButtonClassName="w-8 h-8 flex items-center justify-center text-foreground-secondary hover:text-foreground hover:bg-background-tertiary rounded-lg text-xl transition-colors"
    >
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("nameLabel")} <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => {
            const name = e.target.value;
            setForm({
              ...form,
              name,
              slug: toSlug(name),
            });
          }}
          required
          className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold-500"
        />
      </div>
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("descriptionLabel")}
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold-500"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-foreground-secondary mb-1">
            {t("priceLabel")} <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
            className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold-500"
          />
        </div>
        <div>
          <label className="block text-sm text-foreground-secondary mb-1">
            {t("durationLabel")} <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            required
            className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>
      {/* Includes Selector */}
      <div className="border border-border rounded-lg p-3 sm:p-4 bg-background/50 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <label className="block text-sm font-medium text-foreground">{t("includesLabel")}</label>
          <span className="text-xs text-foreground-tertiary">{t("includesSelectorDesc")}</span>
        </div>

        {/* All Menu Toggle */}
        <label className="flex items-center gap-2 cursor-pointer py-1">
          <input
            type="checkbox"
            checked={form.isAllMenu}
            onChange={(e) => setForm({ ...form, isAllMenu: e.target.checked })}
            className="rounded border-border w-4 h-4 accent-gold-500"
          />
          <span className="text-sm text-foreground font-medium">{t("allMenuLabel")}</span>
        </label>

        {form.isAllMenu ? (
          <p className="text-sm text-foreground-tertiary italic">{t("allMenuDesc")}</p>
        ) : (
          <>
            {/* Selected Items Display Box */}
            <div className="min-h-[48px] p-2.5 border border-border rounded-lg bg-background flex flex-wrap gap-2 items-center">
              {currentIncludesArray.length === 0 ? (
                <span className="text-sm text-foreground-tertiary italic">
                  {t("noIncludesSelected")}
                </span>
              ) : (
                currentIncludesArray.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-gold-500/20 border border-gold-500/50 text-gold-400 font-medium"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => toggleIncludeItem(item)}
                      className="hover:text-red-400 transition-colors text-xs font-bold leading-none p-0.5"
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Tab Switcher & Search */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <div className="flex bg-background-tertiary p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryTab("food")}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors min-h-[36px] ${
                    selectedCategoryTab === "food"
                      ? "bg-gold-500 text-background"
                      : "text-foreground-secondary hover:text-foreground"
                  }`}
                >
                  {t("foodTab", { count: menuItems.filter((i) => i.type === "food").length })}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategoryTab("drink")}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors min-h-[36px] ${
                    selectedCategoryTab === "drink"
                      ? "bg-gold-500 text-background"
                      : "text-foreground-secondary hover:text-foreground"
                  }`}
                >
                  {t("drinkTab", { count: menuItems.filter((i) => i.type === "drink").length })}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategoryTab("category")}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors min-h-[36px] ${
                    selectedCategoryTab === "category"
                      ? "bg-gold-500 text-background"
                      : "text-foreground-secondary hover:text-foreground"
                  }`}
                >
                  {t("categoryTab", { count: categories.length })}
                </button>
              </div>
              <input
                type="text"
                placeholder={t("searchMenuPlaceholder")}
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold-500"
              />
            </div>

            {/* Quick Pick Pills */}
            <div className="max-h-48 overflow-y-auto border border-border/50 rounded-lg p-2.5 flex flex-wrap gap-2 bg-background">
              {displayItems.length === 0 ? (
                <span className="text-sm text-foreground-tertiary p-2">
                  {t("noMenuItemsFound", { type: selectedCategoryTab })}
                </span>
              ) : (
                displayItems.map((item) => {
                  const isSelected = currentIncludesArray.includes(item.name);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => toggleIncludeItem(item.name)}
                      className={`px-3 py-1.5 text-sm rounded-lg border transition-all min-h-[36px] flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-gold-500/20 border-gold-500 text-gold-400 font-medium"
                          : "bg-background-tertiary/50 border-border text-foreground-secondary hover:border-gold-500/50 hover:text-foreground"
                      }`}
                    >
                      <span className="text-xs">{isSelected ? "✓" : "+"}</span>
                      <span>{item.name}</span>
                    </button>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">{t("notesLabel")}</label>
        <textarea
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          rows={3}
          placeholder={t("notesPlaceholder")}
          className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold-500"
        />
        <p className="text-xs text-foreground-tertiary mt-1">{t("notesHint")}</p>
      </div>

      <ImageUpload
        value={form.imageUrl}
        onChange={(url, file) => {
          setForm({ ...form, imageUrl: url });
          setImageFile(file || null);
        }}
        folder="buffet-menu"
      />
      <label className="flex items-center gap-2 cursor-pointer py-1">
        <input
          type="checkbox"
          checked={form.isPopular}
          onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
          className="rounded border-border w-4 h-4 accent-gold-500"
        />
        <span className="text-sm text-foreground font-medium">{t("popularLabel")}</span>
      </label>
      <AdvancedSection title={tc("advancedOptions")}>
        <PositionField
          value={form.position}
          onChange={(v) => setForm({ ...form, position: v })}
          label={tc("positionLabel")}
          hint={tc("positionHint")}
        />
      </AdvancedSection>
    </FormModal>
  );
}
