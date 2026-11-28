import React from "react";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

interface FoodBadgesProps {
  isPopular?: boolean;
  isRecommended?: boolean;
  className?: string;
}

export function FoodBadges({ isPopular, isRecommended, className = "" }: FoodBadgesProps) {
  const t = useTranslations("foodMenu");

  if (!isPopular && !isRecommended) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {isPopular && (
        <span
          className="inline-flex text-gold-400"
          title={t("popularLabel")}
          aria-label={t("popularLabel")}
        >
          <Star size={14} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
        </span>
      )}
      {isRecommended && (
        <span className="text-xs px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 font-medium rounded-md whitespace-nowrap">
          {t("recommendedLabel")}
        </span>
      )}
    </div>
  );
}
