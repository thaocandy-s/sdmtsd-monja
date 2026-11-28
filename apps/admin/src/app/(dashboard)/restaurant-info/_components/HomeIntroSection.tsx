"use client";

import { useTranslations } from "next-intl";
import { ImageUpload } from "@/shared/components/image-upload";
import { RestaurantFormData } from "./types";

interface HomeIntroSectionProps {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
  onImageFileChange: (file: File | null) => void;
}

export function HomeIntroSection({ form, setForm, onImageFileChange }: HomeIntroSectionProps) {
  const t = useTranslations("restaurantInfo");

  return (
    <section className="space-y-4 border-t border-border pt-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{t("homeIntroTitle")}</h3>
        <p className="text-sm text-foreground-secondary mt-1">{t("homeIntroHint")}</p>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.showHomeIntro}
          onChange={(event) => setForm({ ...form, showHomeIntro: event.target.checked })}
          className="rounded border-border"
        />
        <span className="text-sm text-foreground">{t("showHomeIntro")}</span>
      </label>

      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("homeIntroHeading")}
        </label>
        <input
          type="text"
          value={form.homeIntroTitle}
          onChange={(event) => setForm({ ...form, homeIntroTitle: event.target.value })}
          className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
          placeholder={form.name}
        />
      </div>

      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("homeIntroDescription")}
        </label>
        <textarea
          value={form.homeIntroDescription}
          onChange={(event) => setForm({ ...form, homeIntroDescription: event.target.value })}
          rows={5}
          className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
          placeholder={form.description}
        />
      </div>

      <ImageUpload
        value={form.homeIntroImageUrl}
        onChange={(url, file) => {
          setForm({ ...form, homeIntroImageUrl: url });
          onImageFileChange(file || null);
        }}
        label={t("homeIntroImage")}
        folder="restaurant"
      />
    </section>
  );
}
