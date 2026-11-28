"use client";

import { useTranslations } from "next-intl";
import { MultiImageUpload } from "@/shared/components/image-upload";
import { RestaurantFormData } from "./types";

interface ForeignMenuSectionProps {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
  foreignFiles: File[];
  foodFiles: File[];
  drinkFiles: File[];
  onForeignFilesChange: (files: File[]) => void;
  onFoodFilesChange: (files: File[]) => void;
  onDrinkFilesChange: (files: File[]) => void;
}

export function ForeignMenuSection({
  form,
  setForm,
  foreignFiles,
  foodFiles,
  drinkFiles,
  onForeignFilesChange,
  onFoodFilesChange,
  onDrinkFilesChange,
}: ForeignMenuSectionProps) {
  const t = useTranslations("restaurantInfo");

  return (
    <section className="border-t border-border pt-6">
      <h3 className="text-lg font-semibold text-foreground">{t("menuGalleryTitle")}</h3>
      <p className="mb-5 mt-1 text-sm text-foreground-secondary">{t("menuGalleryHint")}</p>

      <div className="space-y-6">
        <MultiImageUpload
          value={form.foodMenuImages}
          files={foodFiles}
          folder="restaurant/food-menu"
          label={t("foodMenuImages")}
          onChange={(urls, nextFiles) => {
            setForm((current) => ({ ...current, foodMenuImages: urls }));
            onFoodFilesChange(nextFiles);
          }}
        />

        <MultiImageUpload
          value={form.drinkMenuImages}
          files={drinkFiles}
          folder="restaurant/drink-menu"
          label={t("drinkMenuImages")}
          onChange={(urls, nextFiles) => {
            setForm((current) => ({ ...current, drinkMenuImages: urls }));
            onDrinkFilesChange(nextFiles);
          }}
        />

        <MultiImageUpload
          value={form.foreignMenuImages}
          files={foreignFiles}
          folder="restaurant/foreign-menu"
          label={t("foreignMenuImages")}
          onChange={(urls, nextFiles) => {
            setForm((current) => ({ ...current, foreignMenuImages: urls }));
            onForeignFilesChange(nextFiles);
          }}
        />
      </div>
    </section>
  );
}
