import React from "react";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

interface DrinkBadgesProps {
  isPopular?: boolean;
  className?: string;
}

export function DrinkBadges({ isPopular, className = "" }: DrinkBadgesProps) {
  const t = useTranslations("drinkMenu");
  const hasBadges = isPopular;
  if (!hasBadges) return null;

  return (
    <div className={`inline-flex items-center ${className}`}>
      {isPopular && (
        <span
          className="inline-flex text-gold-400"
          title={t("popularLabel")}
          aria-label={t("popularLabel")}
        >
          <Star size={14} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
