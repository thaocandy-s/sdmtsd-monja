"use client";

import { useTranslations } from "next-intl";
import { SortableList, OrderBadge } from "@/shared/components/sortable-list";
import { FaqItem } from "./types";

interface FaqItemListProps {
  items: FaqItem[];
  onEdit: (item: FaqItem) => void;
  onDelete: (id: string) => void;
  // FAQ questions are ordered globally across all categories.
  onReorder?: (orderedIds: string[]) => void;
  isFiltering?: boolean;
  getHighlightProps: (id: string) => { "data-highlight-id": string; className: string };
}

export function FaqItemList({
  items,
  onEdit,
  onDelete,
  onReorder,
  isFiltering = false,
  getHighlightProps,
}: FaqItemListProps) {
  const t = useTranslations("faq");
  const tc = useTranslations("common");

  if (items.length === 0) {
    return (
      <div className="bg-background-secondary border border-border rounded-lg p-12 text-center">
        <p className="text-foreground-secondary">{t(isFiltering ? "noSearchResults" : "noFaqs")}</p>
      </div>
    );
  }

  const renderCard = (item: FaqItem, index: number, handle: React.ReactNode) => {
    const hp = getHighlightProps(item.id);
    return (
      <div
        {...hp}
        className={`bg-background-secondary border border-border rounded-lg p-4 ${hp.className}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="pt-0.5">{handle}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <OrderBadge order={index + 1} />
                <h3 className="font-medium text-foreground truncate">{item.question}</h3>
              </div>
              <p className="text-sm text-foreground-secondary mt-1 line-clamp-2">{item.answer}</p>
              <div className="flex items-center gap-3 mt-2">
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    item.isPublished
                      ? "bg-green-500/20 text-green-400"
                      : "bg-yellow-500/20 text-yellow-400"
                  }`}
                >
                  {item.isPublished ? tc("published") : tc("draft")}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-background-tertiary text-foreground-secondary">
                  {item.category?.name ?? t("uncategorized")}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3 ml-4 shrink-0">
            <button
              onClick={() => onEdit(item)}
              className="text-gold-400 hover:text-gold-300 text-sm font-medium transition-colors"
            >
              {tc("edit")}
            </button>
            <button
              onClick={() => onDelete(item.id)}
              className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors"
            >
              {tc("delete")}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return onReorder ? (
    <SortableList
      items={items}
      onReorder={onReorder}
      className="space-y-3"
      renderItem={renderCard}
    />
  ) : (
    <div className="space-y-3">{items.map((item, index) => renderCard(item, index, null))}</div>
  );
}
