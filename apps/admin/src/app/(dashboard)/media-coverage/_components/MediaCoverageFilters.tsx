import { useTranslations } from "next-intl";
import { CATEGORY_OPTIONS } from "./types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@resto-hub/ui";

interface MediaCoverageFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterCategory: string;
  onCategoryChange: (value: string) => void;
  onReorder: () => void;
}

export function MediaCoverageFilters({
  search,
  onSearchChange,
  filterCategory,
  onCategoryChange,
  onReorder,
}: MediaCoverageFiltersProps) {
  const t = useTranslations("mediaCoverage");
  const tc = useTranslations("common");

  return (
    <div className="flex flex-col gap-3 mb-6 md:gap-4">
      <input
        type="text"
        placeholder={t("searchPlaceholder")}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full mb-1 bg-background-secondary border border-border rounded-lg px-4 py-2 text-foreground placeholder-foreground-tertiary focus:outline-none focus:border-gold-500 md:mb-0"
      />
      <div className="grid w-full grid-cols-2 items-stretch gap-3 md:gap-4">
        <Select
          value={filterCategory || "all"}
          onValueChange={(v) => onCategoryChange(v === "all" ? "" : v)}
        >
          <SelectTrigger className="h-11 w-full min-w-0">
            <SelectValue placeholder={t("categoryFilter")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("categoryFilter")}</SelectItem>
            {CATEGORY_OPTIONS.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {t(`category.${cat}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <button
          type="button"
          onClick={onReorder}
          className="inline-flex h-11 w-full items-center justify-center bg-background-secondary border border-border hover:bg-background-tertiary text-foreground px-4 rounded-lg font-medium transition-colors"
        >
          {tc("reorder")}
        </button>
      </div>
    </div>
  );
}
