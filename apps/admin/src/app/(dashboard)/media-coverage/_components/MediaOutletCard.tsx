import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Pencil, Trash2 } from "lucide-react";
import { getApiUrl } from "@/lib/api-client";
import { MediaOutlet } from "./types";

const seededLogoByOutletId: Record<string, string> = {
  "outlet-nhk": "/images/media/nhk.svg",
  "outlet-forbes": "/images/media/forbes.svg",
  "outlet-michelin": "/images/media/michelin.svg",
  "outlet-timeout": "/images/media/time-out.svg",
};

interface MediaOutletCardProps {
  item: MediaOutlet;
  onEdit: (item: MediaOutlet) => void;
  onDelete: (id: string) => void;
  getHighlightProps?: (id: string) => { "data-highlight-id": string; className: string };
}

export function MediaOutletCard({
  item,
  onEdit,
  onDelete,
  getHighlightProps,
}: MediaOutletCardProps) {
  const t = useTranslations("mediaCoverage");
  const tc = useTranslations("common");
  const hp = getHighlightProps?.(item.id);
  const logoSrc = getApiUrl(seededLogoByOutletId[item.id] ?? item.logoUrl);

  return (
    <div
      {...hp}
      className={`group flex flex-col rounded-xl border border-border bg-background-secondary p-4 transition-all duration-200 hover:border-gold-500/40 hover:shadow-lg hover:shadow-black/10 ${
        hp?.className ?? ""
      }`}
    >
      <div className="flex h-20 w-full items-center justify-center rounded-lg bg-white px-4 shadow-inner">
        {item.logoUrl ? (
          <AdminImage
            src={logoSrc}
            alt={item.name}
            className="max-h-12 max-w-full object-contain"
          />
        ) : (
          <span className="text-xs text-gray-500">{t("noImage")}</span>
        )}
      </div>
      <h3 className="mt-4 min-h-6 text-center text-base font-semibold text-foreground">
        {item.name}
      </h3>
      <div className="mt-auto grid w-full grid-cols-2 gap-2 pt-4">
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gold-500/30 bg-gold-500/10 px-2 text-sm font-semibold text-gold-300 transition-colors hover:border-gold-400 hover:bg-gold-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
        >
          <Pencil className="size-4" aria-hidden="true" />
          {tc("edit")}
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-2 text-sm font-semibold text-red-300 transition-colors hover:border-red-400 hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          {tc("delete")}
        </button>
      </div>
    </div>
  );
}
