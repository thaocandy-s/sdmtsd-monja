"use client";

import { useTranslations } from "next-intl";
import { Restaurant } from "./types";

interface OpeningHoursSectionProps {
  restaurant: Restaurant | null;
}

const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function OpeningHoursSection({ restaurant }: OpeningHoursSectionProps) {
  const t = useTranslations("info");

  return (
    <section className="bg-background-secondary border border-border rounded-lg p-6">
      <h2 className="text-lg font-semibold text-gold-400 mb-2">{t("hours")}</h2>
      {restaurant?.openingHours ? (
        <div className="space-y-1">
          {DAY_KEYS.map((day) => {
            const hours = restaurant.openingHours?.[day];
            if (!hours) return null;
            return (
              <div key={day} className="flex justify-between text-foreground-secondary">
                <span>{t(day)}</span>
                <span>{hours as string}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-foreground-secondary">{t("noHours")}</p>
      )}
      {restaurant?.holidays &&
        !Array.isArray(restaurant.holidays) &&
        (() => {
          const config = restaurant.holidays as Record<string, unknown>;
          const selected = Array.isArray(config.selected) ? (config.selected as string[]) : [];
          const mode =
            config.mode === "all" ? "all" : config.mode === "selected" ? "selected" : "none";
          if (mode === "none") return null;
          const holidayNames: Record<string, string> = {
            new_year: "元日",
            coming_of_age: "成人の日",
            national_foundation: "建国記念の日",
            emperor_birthday: "天皇誕生日",
            vernal_equinox: "春分の日",
            showa_day: "昭和の日",
            constitution_day: "憲法記念日",
            greenery_day: "みどりの日",
            children_day: "こどもの日",
            marine_day: "海の日",
            mountain_day: "山の日",
            respect_for_aged: "敬老の日",
            autumnal_equinox: "秋分の日",
            sports_day: "スポーツの日",
            culture_day: "文化の日",
            labor_thanksgiving: "勤労感謝の日",
          };
          const ids = mode === "all" ? Object.keys(holidayNames) : selected;
          return (
            <div className="mt-4 border-t border-border pt-3">
              <h3 className="text-sm font-semibold text-gold-400">{t("holidays")}</h3>
              {mode === "all" ? (
                <p className="mt-1 text-sm text-foreground-secondary">{t("allHolidaysClosed")}</p>
              ) : (
                <ul className="mt-1 space-y-1 text-sm text-foreground-secondary">
                  {ids
                    .filter((id) => holidayNames[id])
                    .map((id) => (
                      <li key={id} className="flex justify-between gap-3">
                        <span>{holidayNames[id]}</span>
                        <span>
                          {(config.hours as Record<string, string> | undefined)?.[id] ||
                            t("closedDay")}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          );
        })()}
    </section>
  );
}
