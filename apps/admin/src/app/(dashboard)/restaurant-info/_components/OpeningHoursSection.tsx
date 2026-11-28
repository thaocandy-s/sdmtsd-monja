"use client";

import { useTranslations } from "next-intl";
import { RestaurantFormData } from "./types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@resto-hub/ui";

interface OpeningHoursSectionProps {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
}

const DAYS = [
  { key: "monday", label: "月曜日 (Monday)" },
  { key: "tuesday", label: "火曜日 (Tuesday)" },
  { key: "wednesday", label: "水曜日 (Wednesday)" },
  { key: "thursday", label: "木曜日 (Thursday)" },
  { key: "friday", label: "金曜日 (Friday)" },
  { key: "saturday", label: "土曜日 (Saturday)" },
  { key: "sunday", label: "日曜日 (Sunday)" },
];

const JAPANESE_HOLIDAYS = [
  ["new_year", "元日 (New Year's Day)"],
  ["coming_of_age", "成人の日 (Coming of Age Day)"],
  ["national_foundation", "建国記念の日 (National Foundation Day)"],
  ["emperor_birthday", "天皇誕生日 (Emperor's Birthday)"],
  ["vernal_equinox", "春分の日 (Vernal Equinox Day)"],
  ["showa_day", "昭和の日 (Showa Day)"],
  ["constitution_day", "憲法記念日 (Constitution Memorial Day)"],
  ["greenery_day", "みどりの日 (Greenery Day)"],
  ["children_day", "こどもの日 (Children's Day)"],
  ["marine_day", "海の日 (Marine Day)"],
  ["mountain_day", "山の日 (Mountain Day)"],
  ["respect_for_aged", "敬老の日 (Respect for the Aged Day)"],
  ["autumnal_equinox", "秋分の日 (Autumnal Equinox Day)"],
  ["sports_day", "スポーツの日 (Sports Day)"],
  ["culture_day", "文化の日 (Culture Day)"],
  ["labor_thanksgiving", "勤労感謝の日 (Labor Thanksgiving Day)"],
] as const;

// Tạo danh sách giờ từ 00:00 đến 23:30 (mỗi nấc 30 phút)
const TIME_OPTIONS = Array.from({ length: 49 }, (_, i) => {
  const hours = Math.floor(i / 2)
    .toString()
    .padStart(2, "0");
  const minutes = i % 2 === 0 ? "00" : "30";
  return `${hours}:${minutes}`;
});

/** Helper bóc tách chuỗi giờ "11:00 - 22:00" thành state chọn */
function parseTimeRange(value?: string) {
  if (!value || value.toLowerCase() === "closed") {
    return { isClosed: true, openTime: "11:00", closeTime: "22:00" };
  }
  const parts = value.split("-").map((s) => s.trim());
  if (parts.length >= 2) {
    return { isClosed: false, openTime: parts[0] || "11:00", closeTime: parts[1] || "22:00" };
  }
  return { isClosed: false, openTime: "11:00", closeTime: "22:00" };
}

export function OpeningHoursSection({ form, setForm }: OpeningHoursSectionProps) {
  const t = useTranslations("restaurantInfo");
  const holidayConfig = (() => {
    try {
      const parsed = JSON.parse(form.holidays || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  })();
  const holidayMode =
    holidayConfig.mode === "selected" ? "selected" : holidayConfig.mode === "all" ? "all" : "none";
  const selectedHolidays = Array.isArray(holidayConfig.selected)
    ? (holidayConfig.selected as string[])
    : [];
  const holidayHours =
    holidayConfig.hours && typeof holidayConfig.hours === "object"
      ? (holidayConfig.hours as Record<string, string>)
      : {};
  const updateHolidayConfig = (next: Record<string, unknown>) => {
    setForm((prev) => ({ ...prev, holidays: JSON.stringify({ ...holidayConfig, ...next }) }));
  };

  const handleToggleClosed = (key: string, currentIsClosed: boolean) => {
    const currentParsed = parseTimeRange(form.openingHours[key]);
    const nextIsClosed = !currentIsClosed;

    const newValue = nextIsClosed
      ? "Closed"
      : `${currentParsed.openTime} - ${currentParsed.closeTime}`;

    setForm((prev) => ({
      ...prev,
      openingHours: {
        ...prev.openingHours,
        [key]: newValue,
      },
    }));
  };

  const handleTimeChange = (key: string, type: "open" | "close", newTime: string) => {
    const currentParsed = parseTimeRange(form.openingHours[key]);
    const openTime = type === "open" ? newTime : currentParsed.openTime;
    const closeTime = type === "close" ? newTime : currentParsed.closeTime;

    setForm((prev) => ({
      ...prev,
      openingHours: {
        ...prev.openingHours,
        [key]: `${openTime} - ${closeTime}`,
      },
    }));
  };

  return (
    <div className="pt-4 border-t border-border space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-md font-semibold text-foreground">⏰ {t("openingHoursTitle")}</h3>
      </div>

      {/* Opening Hours Selector Grid */}
      <div className="space-y-3 bg-background p-4 rounded-lg border border-border/80">
        <span className="block text-xs font-medium text-foreground-secondary mb-2">
          {t("openingHoursDesc")}
        </span>

        {DAYS.map(({ key }) => {
          const { isClosed, openTime, closeTime } = parseTimeRange(form.openingHours[key]);
          const dayName = t(`days.${key}`);

          return (
            <div
              key={key}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-md bg-background-secondary/50 hover:bg-background-secondary transition-colors"
            >
              {/* Day Label & Toggle Status */}
              <div className="flex items-center gap-3 min-w-[180px]">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={!isClosed}
                    onChange={() => handleToggleClosed(key, isClosed)}
                    className="rounded border-border text-gold-500 focus:ring-gold-500"
                  />
                  <span>{dayName}</span>
                </label>
              </div>

              {/* Status Badge & Selects */}
              {isClosed ? (
                <div className="flex items-center gap-2">
                  <span className="inline-block px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded font-medium">
                    {t("closed")}
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-foreground-secondary">{t("from")}</span>
                    <Select
                      value={openTime}
                      onValueChange={(value) => handleTimeChange(key, "open", value)}
                    >
                      <SelectTrigger className="h-8 w-24 bg-background px-2 text-xs font-mono">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((time) => (
                          <SelectItem key={time} value={time} className="font-mono">
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <span className="text-xs text-foreground-tertiary">{t("to")}</span>

                  <div className="flex items-center gap-1.5">
                    <Select
                      value={closeTime}
                      onValueChange={(value) => handleTimeChange(key, "close", value)}
                    >
                      <SelectTrigger className="h-8 w-24 bg-background px-2 text-xs font-mono">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((time) => (
                          <SelectItem key={time} value={time} className="font-mono">
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <span className="inline-block ml-1 px-2 py-0.5 bg-green-500/10 text-green-400 text-[11px] rounded font-mono whitespace-nowrap">
                    {openTime} - {closeTime}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-3 bg-background p-4 rounded-lg border border-border/80">
        <div>
          <h4 className="text-sm font-semibold text-foreground">{t("japaneseHolidaysTitle")}</h4>
          <p className="text-xs text-foreground-secondary mt-1">{t("japaneseHolidaysDesc")}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {(
            [
              ["none", t("holidayModeNone")],
              ["all", t("holidayModeAll")],
              ["selected", t("holidayModeSelected")],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="holidayMode"
                checked={holidayMode === value}
                onChange={() => updateHolidayConfig({ mode: value })}
              />
              {label}
            </label>
          ))}
        </div>
        {holidayMode !== "none" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {JAPANESE_HOLIDAYS.map(([key, label]) => {
              const closed = holidayMode === "all" || selectedHolidays.includes(key);
              const range = holidayHours[key] || "11:00 - 22:00";
              const [open = "11:00", close = "22:00"] = range.split(" - ");
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-background-secondary/50 p-2"
                >
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={closed}
                      disabled={holidayMode === "all"}
                      onChange={(e) => {
                        const next = new Set(selectedHolidays);
                        e.target.checked ? next.add(key) : next.delete(key);
                        updateHolidayConfig({ selected: [...next] });
                      }}
                    />
                    {label}
                  </label>
                  {closed ? (
                    <span className="text-xs text-red-400">{t("closed")}</span>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Select
                        value={open}
                        onValueChange={(v) =>
                          updateHolidayConfig({
                            hours: { ...holidayHours, [key]: `${v} - ${close}` },
                          })
                        }
                      >
                        <SelectTrigger className="h-8 w-20 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_OPTIONS.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span>–</span>
                      <Select
                        value={close}
                        onValueChange={(v) =>
                          updateHolidayConfig({
                            hours: { ...holidayHours, [key]: `${open} - ${v}` },
                          })
                        }
                      >
                        <SelectTrigger className="h-8 w-20 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_OPTIONS.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
