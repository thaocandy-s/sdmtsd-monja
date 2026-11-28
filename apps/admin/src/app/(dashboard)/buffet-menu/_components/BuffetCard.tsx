import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Buffet } from "./types";

interface BuffetCardProps {
  buffet: Buffet;
  onEdit: (buffet: Buffet) => void;
  onDelete: (id: string) => void;
}

export function BuffetCard({ buffet, onEdit, onDelete }: BuffetCardProps) {
  const t = useTranslations("buffetMenu");
  const tc = useTranslations("common");

  return (
    <div className="bg-background-secondary border border-border rounded-xl p-4 flex flex-col gap-3 shadow-sm transition-colors hover:border-border/80">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-14 h-14 rounded-lg overflow-hidden bg-background-tertiary flex-shrink-0 ring-1 ring-border/60">
          {buffet.imageUrl ? (
            <AdminImage
              src={buffet.imageUrl}
              alt={buffet.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground-tertiary text-xs">
              {t("noImage")}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-semibold text-foreground text-sm leading-snug break-words">
              {buffet.name}
            </h3>
            {buffet.isPopular && (
              <span className="text-[10px] bg-gold-500/20 text-gold-400 px-1.5 py-0.5 rounded font-medium flex-shrink-0">
                {t("popularLabel")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Middle Section: Short Description (max 2 lines) */}
      {buffet.description && (
        <p className="border-t border-border/40 pt-3 text-xs text-foreground-secondary line-clamp-2 leading-relaxed">
          {buffet.description}
        </p>
      )}

      {/* Information Section: Clean 2-Column Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-background/60 p-3 text-xs">
        <div className="flex flex-col gap-0.5">
          <span className="text-foreground-tertiary font-medium">{t("priceLabel")}</span>
          <span className="text-gold-400 font-semibold text-sm">
            ¥{buffet.price.toLocaleString()}
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-foreground-tertiary font-medium">{t("durationLabel")}</span>
          <span className="text-foreground font-medium">
            {t("durationFormat", { duration: buffet.duration })}
          </span>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
        <button
          type="button"
          onClick={() => onEdit(buffet)}
          className="min-h-9 min-w-[4.5rem] rounded-lg border border-gold-500/40 bg-gold-500/10 px-3 text-xs font-semibold text-gold-300 transition-colors hover:bg-gold-500/20"
        >
          {tc("edit")}
        </button>
        <button
          type="button"
          onClick={() => onDelete(buffet.id)}
          className="min-h-9 min-w-[4.5rem] rounded-lg border border-red-500/40 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
        >
          {tc("delete")}
        </button>
      </div>
    </div>
  );
}
