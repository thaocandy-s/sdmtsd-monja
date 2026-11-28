"use client";

import { useLocale, useTranslations } from "next-intl";
import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";

export interface Winner {
  id: string;
  participantName: string;
  imageUrl: string | null;
  challengeName: string | null;
  discountAwarded: string | null;
  completedAt: string;
}

interface WinnerCardProps {
  winner: Winner;
}

export function WinnerCard({ winner }: WinnerCardProps) {
  const locale = useLocale();
  const t = useTranslations("challenge");

  return (
    <div className="bg-background-secondary border border-border rounded-lg overflow-hidden">
      <div className="relative aspect-square bg-background-tertiary">
        {winner.imageUrl ? (
          <LoadingImage
            src={winner.imageUrl}
            alt={winner.participantName}
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            className="object-cover"
          />
        ) : (
          <ImagePlaceholder />
        )}
      </div>
      <div className="p-3">
        <h3 className="font-medium text-foreground truncate">{winner.participantName}</h3>
        <p className="text-xs text-foreground-secondary mt-1">
          {t("completedAt")}:{" "}
          {new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }).format(new Date(winner.completedAt))}
        </p>
        {winner.challengeName && (
          <p className="text-xs text-foreground-secondary truncate">{winner.challengeName}</p>
        )}
        {winner.discountAwarded && (
          <p className="text-xs text-gold-400 mt-1">{winner.discountAwarded}</p>
        )}
      </div>
    </div>
  );
}
