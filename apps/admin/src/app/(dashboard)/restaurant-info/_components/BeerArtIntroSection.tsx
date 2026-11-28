"use client";

import { useTranslations } from "next-intl";
import { RestaurantFormData } from "./types";

interface BeerArtIntroSectionProps {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
}

const languages = [
  { code: "En", label: "English" },
  { code: "Ja", label: "日本語" },
] as const;

export function BeerArtIntroSection({ form, setForm }: BeerArtIntroSectionProps) {
  const t = useTranslations("restaurantInfo");

  return (
    <section className="space-y-5 border-t border-border pt-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{t("beerArtIntroTitle")}</h3>
        <p className="mt-1 text-sm text-foreground-secondary">{t("beerArtIntroHint")}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {languages.map(({ code, label }) => {
          const eyebrowKey = `beerArtEyebrow${code}` as const;
          const titleKey = `beerArtTitle${code}` as const;
          const descriptionKey = `beerArtDescription${code}` as const;

          return (
            <fieldset key={code} className="space-y-4 rounded-xl border border-border p-4">
              <legend className="px-2 text-sm font-semibold text-gold-400">{label}</legend>
              <div>
                <label className="mb-1 block text-sm text-foreground-secondary">
                  {t("beerArtEyebrow")}
                </label>
                <input
                  value={form[eyebrowKey]}
                  onChange={(event) => setForm({ ...form, [eyebrowKey]: event.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground-secondary">
                  {t("beerArtHeading")}
                </label>
                <input
                  value={form[titleKey]}
                  onChange={(event) => setForm({ ...form, [titleKey]: event.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground-secondary">
                  {t("beerArtDescription")}
                </label>
                <textarea
                  value={form[descriptionKey]}
                  onChange={(event) => setForm({ ...form, [descriptionKey]: event.target.value })}
                  rows={5}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground focus:border-gold-500 focus:outline-none"
                />
              </div>
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
