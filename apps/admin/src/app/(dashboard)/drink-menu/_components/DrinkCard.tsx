import { AdminImage } from "@/shared/components/admin-image";
import { useTranslations } from "next-intl";
import { Drink } from "./types";
import { formatPriceWithTax } from "@resto-hub/utils";
import { useTaxRate } from "@/shared/hooks/use-tax-rate";
import { DrinkBadges } from "./DrinkBadges";

interface DrinkCardProps {
  drink: Drink;
  onEdit: (drink: Drink) => void;
  onDelete: (id: string) => void;
}

export function DrinkCard({ drink, onEdit, onDelete }: DrinkCardProps) {
  const t = useTranslations("drinkMenu");
  const tc = useTranslations("common");
  const taxRate = useTaxRate();

  return (
    <div className="bg-background-secondary border border-border rounded-xl p-4 flex flex-col gap-3 shadow-sm transition-colors hover:border-border/80">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-14 h-14 rounded-lg overflow-hidden bg-background-tertiary flex-shrink-0 ring-1 ring-border/60">
          {drink.imageUrl ? (
            <AdminImage
              src={drink.imageUrl}
              alt={drink.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground-tertiary text-xs">
              {t("noImage")}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            <h3 className="min-w-0 flex-1 break-words text-sm font-semibold leading-snug text-foreground">
              {drink.name}
            </h3>
            <DrinkBadges isPopular={drink.isPopular} />
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-xs font-medium text-foreground-tertiary">
              {drink.category?.name}
            </p>
            <span className="shrink-0 text-right text-xs font-semibold tabular-nums text-gold-400">
              {formatPriceWithTax(drink.price, taxRate)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
        <button
          type="button"
          onClick={() => onEdit(drink)}
          className="min-h-9 min-w-[4.5rem] rounded-lg border border-gold-500/40 bg-gold-500/10 px-3 text-xs font-semibold text-gold-300 transition-colors hover:bg-gold-500/20"
        >
          {tc("edit")}
        </button>
        <button
          type="button"
          onClick={() => onDelete(drink.id)}
          className="min-h-9 min-w-[4.5rem] rounded-lg border border-red-500/40 bg-red-500/10 px-3 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
        >
          {tc("delete")}
        </button>
      </div>
    </div>
  );
}
