import { AdminImage } from "@/shared/components/admin-image";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import { MediaCoverage } from "./types";

interface MediaCoverageCardProps {
  item: MediaCoverage;
  onEdit: (item: MediaCoverage) => void;
  onDelete: (id: string) => void;
  getHighlightProps?: (id: string) => { "data-highlight-id": string; className: string };
}

export function MediaCoverageCard({
  item,
  onEdit,
  onDelete,
  getHighlightProps,
}: MediaCoverageCardProps) {
  const t = useTranslations("mediaCoverage");
  const tc = useTranslations("common");
  const locale = useLocale();
  const hp = getHighlightProps?.(item.id);

  return (
    <div
      {...hp}
      className={`bg-background-secondary border border-border rounded-xl overflow-hidden group transition-all duration-200 hover:border-gold-500/40 hover:shadow-lg hover:shadow-black/10 ${
        hp?.className ?? ""
      }`}
    >
      <div className="aspect-[16/9] bg-background-tertiary relative overflow-hidden">
        {item.imageUrl ? (
          <AdminImage
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground-tertiary text-xs">
            {t("noImage")}
          </div>
        )}
        {item.isFeatured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1.5 text-xs font-semibold text-background shadow-md">
            <span aria-hidden="true">★</span>
            {t("featuredLabel")}
          </span>
        )}
      </div>
      <div className="flex min-h-[190px] flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="truncate text-sm font-semibold text-gold-400">{item.mediaName}</p>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-foreground-tertiary">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {new Date(item.publishedAt).toLocaleDateString(locale)}
          </span>
        </div>
        <h3 className="text-base font-semibold leading-snug text-foreground line-clamp-2">
          {item.title}
        </h3>
        {item.description && (
          <p className="mt-2 text-sm leading-relaxed text-foreground-secondary line-clamp-2">
            {item.description}
          </p>
        )}
        <div className="mt-3">
          <span className="inline-flex rounded-full border border-gold-500/20 bg-gold-500/10 px-2.5 py-1 text-xs font-medium text-gold-400">
            {t(`category.${item.category}`)}
          </span>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gold-500/30 bg-gold-500/10 px-3 text-sm font-semibold text-gold-300 transition-colors hover:border-gold-400 hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <Pencil className="size-4" aria-hidden="true" />
            {tc("edit")}
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-sm font-semibold text-red-300 transition-colors hover:border-red-400 hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {tc("delete")}
          </button>
        </div>
      </div>
    </div>
  );
}
