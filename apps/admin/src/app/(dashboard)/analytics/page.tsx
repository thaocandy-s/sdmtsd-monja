"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import {
  AnalyticsOverview,
  AnalyticsReport,
  AnalyticsTopItem,
  DailyPoint,
} from "./_components/types";
import { AnalyticsSummaryCards } from "./_components/AnalyticsSummaryCards";
import { DailyTrendChart } from "./_components/DailyTrendChart";
import { TopItemsList } from "./_components/TopItemsList";
import { ExportButtons } from "./_components/ExportButtons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@resto-hub/ui";

// Period options — kept short and non-technical for restaurant owners
const PERIODS = [7, 30, 90] as const;

// One query per widget — each endpoint stays small and independently cacheable
function useAnalyticsQuery<T>(section: string, days: number) {
  return useQuery({
    queryKey: ["analytics", section, { days }],
    queryFn: () => api.get<{ data: T }>(`/api/analytics/${section}?days=${days}`),
    placeholderData: keepPreviousData,
  });
}

export default function AnalyticsPage() {
  const t = useTranslations("analytics");
  const [days, setDays] = useState<number>(7);

  const overviewQuery = useAnalyticsQuery<AnalyticsOverview>("overview", days);
  const dailyQuery = useAnalyticsQuery<{ daily: DailyPoint[] }>("daily", days);
  const topCategoriesQuery = useAnalyticsQuery<{ items: AnalyticsTopItem[] }>(
    "top-categories",
    days
  );
  const topDishesQuery = useAnalyticsQuery<{ items: AnalyticsTopItem[] }>("top-dishes", days);
  const topCountriesQuery = useAnalyticsQuery<{ items: AnalyticsTopItem[] }>("top-countries", days);

  const periodLabel = (d: number) => t(`last${d}Days`);

  // Assemble everything currently on screen into one export payload — reused by
  // both CSV and PDF, so exports never trigger extra requests or recalculation.
  const report = useMemo<AnalyticsReport | undefined>(() => {
    const overview = overviewQuery.data?.data;
    const daily = dailyQuery.data?.data.daily;
    if (!overview || !daily) return undefined;

    const end = new Date();
    end.setUTCHours(0, 0, 0, 0);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    const isoDate = (d: Date) => d.toISOString().slice(0, 10);

    return {
      days,
      startDate: isoDate(start),
      endDate: isoDate(end),
      overview,
      daily,
      topCategories: topCategoriesQuery.data?.data.items ?? [],
      topDishes: topDishesQuery.data?.data.items ?? [],
      topCountries: topCountriesQuery.data?.data.items ?? [],
    };
  }, [
    days,
    overviewQuery.data,
    dailyQuery.data,
    topCategoriesQuery.data,
    topDishesQuery.data,
    topCountriesQuery.data,
  ]);

  if (overviewQuery.isPending) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 bg-background-secondary rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <>
      {/* PAGE TITLE */}
      <header className="mb-5 sm:mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>
          <p className="text-foreground-secondary mt-1">{t("subtitle")}</p>
        </div>
      </header>

      {/* SECTION 1 — OVERVIEW CARDS */}
      <AnalyticsSummaryCards overview={overviewQuery.data?.data} />

      {/* PERIOD FILTER AND EXPORTS */}
      <div className="flex items-center justify-between gap-2 mb-5 sm:mb-6">
        <Select value={String(days)} onValueChange={(value) => setDays(Number(value))}>
          <SelectTrigger
            aria-label={t("dateRange")}
            className="w-[132px] sm:w-[150px] text-xs sm:text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start" sideOffset={4}>
            {PERIODS.map((d) => (
              <SelectItem key={d} value={String(d)}>
                {periodLabel(d)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ExportButtons report={report} disabled={dailyQuery.isPending} />
      </div>

      {/* SECTION 2 — TRAFFIC TREND (single line chart, daily visitors) */}
      <DailyTrendChart dailyData={dailyQuery.data?.data.daily} />

      {/* SECTIONS 3 & 4 — TOP CATEGORIES / TOP DISHES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <TopItemsList title={t("topCategories")} items={topCategoriesQuery.data?.data.items} />
        <TopItemsList title={t("topDishes")} items={topDishesQuery.data?.data.items} />
      </div>

      {/* SECTION 5 — VISITORS BY COUNTRY */}
      <div className="mb-8">
        <TopItemsList
          title={t("topCountries")}
          items={topCountriesQuery.data?.data.items}
          isCountryList
        />
      </div>
    </>
  );
}
