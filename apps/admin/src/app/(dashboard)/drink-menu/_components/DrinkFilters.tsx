import { useTranslations } from "next-intl";
import { FilterDropdown } from "@/shared/components/filter-dropdown";
import { Category } from "./types";

interface DrinkFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterCategory: string;
  onCategoryChange: (value: string) => void;
  categories: Category[];
}

export function DrinkFilters({
  search,
  onSearchChange,
  filterCategory,
  onCategoryChange,
  categories,
}: DrinkFiltersProps) {
  const t = useTranslations("drinkMenu");

  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <input
        type="text"
        placeholder={t("searchPlaceholder")}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-background-secondary border border-border rounded-lg px-4 py-2 text-foreground placeholder-foreground-tertiary focus:outline-none focus:border-gold-500 sm:w-auto"
      />
      <div className="flex w-full gap-4 sm:contents">
        <FilterDropdown
          value={filterCategory}
          onChange={onCategoryChange}
          ariaLabel={t("categoryFilter")}
          options={[
            { value: "", label: t("categoryFilter") },
            ...categories.map((cat) => ({ value: cat.slug, label: cat.name })),
          ]}
        />
      </div>
    </div>
  );
}
