import { useTranslations } from "next-intl";
import { AnalyticsOverview } from "./types";

interface Props {
  overview?: AnalyticsOverview;
}

// Period-over-period change in percent (100% when growing from zero)
function changePercent(current: number, previous: number): number {
  if (previous > 0) return Math.round(((current - previous) / previous) * 100);
  return current > 0 ? 100 : 0;
}

function ChangeBadge({ percent }: { percent: number }) {
  const t = useTranslations("analytics");

  return (
    <p
      className={`text-[9px] leading-tight sm:text-[11px] md:text-xs mt-1 font-medium ${percent >= 0 ? "text-green-400" : "text-red-400"}`}
    >
      {percent >= 0 ? "↑" : "↓"} {Math.abs(percent)}% {t("vsPreviousPeriod")}
    </p>
  );
}

export function AnalyticsSummaryCards({ overview }: Props) {
  const t = useTranslations("analytics");

  const cards = [
    {
      label: t("visitors"),
      value: overview?.visitors ?? 0,
      percent: changePercent(overview?.visitors ?? 0, overview?.prevVisitors ?? 0),
      valueClass: "text-gold-400",
    },
    {
      label: t("pageViews"),
      value: overview?.pageViews ?? 0,
      percent: changePercent(overview?.pageViews ?? 0, overview?.prevPageViews ?? 0),
      valueClass: "text-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 md:gap-6 mb-6 md:mb-8">
      {cards.map((card) => (
        <div
          key={card.label}
          className="min-w-0 bg-background-secondary border border-border rounded-lg p-3 md:p-6"
        >
          <p className="text-foreground-secondary text-[11px] sm:text-xs md:text-sm">
            {card.label}
          </p>
          <p
            className={`text-xl sm:text-2xl md:text-3xl font-bold mt-1 md:mt-2 leading-tight ${card.valueClass}`}
          >
            {card.value.toLocaleString()}
          </p>
          <ChangeBadge percent={card.percent} />
        </div>
      ))}
    </div>
  );
}
