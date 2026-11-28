"use client";

import { useTranslations } from "next-intl";
import { ImageUpload } from "@/shared/components/image-upload";
import { RestaurantFormData } from "./types";

interface ChallengeIntroSectionProps {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
  onImageFileChange: (file: File | null) => void;
}

const languages = [
  { code: "En", label: "English" },
  { code: "Ja", label: "日本語" },
] as const;

export function ChallengeIntroSection({
  form,
  setForm,
  onImageFileChange,
}: ChallengeIntroSectionProps) {
  const t = useTranslations("restaurantInfo");

  return (
    <section className="space-y-5 border-t border-border pt-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{t("challengeIntroTitle")}</h3>
        <p className="mt-1 text-sm text-foreground-secondary">{t("challengeIntroHint")}</p>
      </div>

      <ImageUpload
        value={form.challengeImageUrl}
        onChange={(url, file) => {
          setForm({ ...form, challengeImageUrl: url });
          onImageFileChange(file || null);
        }}
        label={t("challengeImage")}
        folder="restaurant/challenge"
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {languages.map(({ code, label }) => {
          const eyebrowKey = `challengeEyebrow${code}` as const;
          const titleKey = `challengeTitle${code}` as const;
          const descriptionKey = `challengeDescription${code}` as const;

          return (
            <fieldset key={code} className="space-y-4 rounded-xl border border-border p-4">
              <legend className="px-2 text-sm font-semibold text-gold-400">{label}</legend>
              <div>
                <label className="mb-1 block text-sm text-foreground-secondary">
                  {t("challengeEyebrow")}
                </label>
                <input
                  value={form[eyebrowKey]}
                  onChange={(event) => setForm({ ...form, [eyebrowKey]: event.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground-secondary">
                  {t("challengeHeading")}
                </label>
                <input
                  value={form[titleKey]}
                  onChange={(event) => setForm({ ...form, [titleKey]: event.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-foreground focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground-secondary">
                  {t("challengeDescription")}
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
