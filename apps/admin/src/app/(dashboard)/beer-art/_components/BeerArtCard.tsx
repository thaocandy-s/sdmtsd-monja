import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Pencil, Trash2 } from "lucide-react";
import { BeerArt } from "./types";

interface BeerArtCardProps {
  item: BeerArt;
  onEdit: (item: BeerArt) => void;
  onDelete: (id: string) => void;
  getHighlightProps?: (id: string) => { "data-highlight-id": string; className: string };
}

export function BeerArtCard({ item, onEdit, onDelete, getHighlightProps }: BeerArtCardProps) {
  const t = useTranslations("beerArt");
  const tc = useTranslations("common");
  const hp = getHighlightProps?.(item.id);

  return (
    <div
      {...hp}
      className={`bg-background-secondary border border-border rounded-lg overflow-hidden group ${
        hp?.className ?? ""
      }`}
    >
      <div className="aspect-square bg-background-tertiary relative">
        {item.imageUrl ? (
          <AdminImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground-tertiary text-xs">
            {t("noImage")}
          </div>
        )}
        {item.isPopular && (
          <span className="absolute top-2 right-2 px-2 py-1 bg-gold-500 text-background text-xs rounded font-medium">
            {t("popularLabel")}
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-medium text-foreground truncate">{item.title}</h3>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button
            onClick={() => onEdit(item)}
            aria-label={`${tc("edit")} ${item.title}`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-gold-500/40 bg-gold-500/10 px-2 text-xs font-semibold text-gold-300 transition-colors hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <Pencil size={14} aria-hidden="true" />
            {tc("edit")}
          </button>
          <button
            onClick={() => onDelete(item.id)}
            aria-label={`${tc("delete")} ${item.title}`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Trash2 size={14} aria-hidden="true" />
            {tc("delete")}
          </button>
        </div>
      </div>
    </div>
  );
}
