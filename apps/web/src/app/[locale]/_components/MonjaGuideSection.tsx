"use client";

import { useTranslations } from "next-intl";
import { AnimatedSection } from "@/shared/components/animated-section-lazy";
import { getYouTubeEmbedUrl } from "@resto-hub/utils";
import { ImagePlaceholder } from "@/shared/components/LoadingImage";
import { SteamOverlay } from "@/shared/components/steam-overlay";

interface MonjaGuideSectionProps {
  imageUrl: string | null;
  videoUrl: string | null;
}

const steps = ["stepOne", "stepTwo", "stepThree"] as const;

export function MonjaGuideSection({ imageUrl, videoUrl }: MonjaGuideSectionProps) {
  const t = useTranslations("home.monjaGuide");
  const youtubeEmbedUrl = getYouTubeEmbedUrl(videoUrl);

  return (
    <AnimatedSection className="relative overflow-hidden border-y border-gold-500/15 bg-background-secondary px-4 py-20 sm:py-24">
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-gold-400">
            {t("eyebrow")}
          </p>
          <h2 className="max-w-xl font-jp text-3xl font-bold leading-tight text-foreground sm:text-5xl">
            {t("title")}
          </h2>
          <p className="mt-5 max-w-xl leading-8 text-foreground-secondary">{t("description")}</p>

          <ol className="mt-8 space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex items-start gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-500 font-bold text-background">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{t(`${step}.title`)}</h3>
                  <p className="mt-1 text-sm leading-6 text-foreground-secondary">
                    {t(`${step}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-gold-500/20 bg-background shadow-2xl shadow-black/25">
          <SteamOverlay />
          {youtubeEmbedUrl ? (
            <iframe
              src={youtubeEmbedUrl}
              title={t("videoCaption")}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video w-full bg-black"
            />
          ) : videoUrl ? (
            <video
              controls
              preload="metadata"
              poster={imageUrl || undefined}
              className="aspect-video w-full object-cover"
            >
              <source src={videoUrl} />
              {t("videoUnsupported")}
            </video>
          ) : imageUrl ? (
            // A plain img supports both remote CMS URLs and local preview paths.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={t("imageAlt")} className="aspect-video w-full object-cover" />
          ) : (
            <div className="relative aspect-video">
              <ImagePlaceholder />
            </div>
          )}
          <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-4">
            <p className="font-medium text-foreground">{t("videoCaption")}</p>
            <span className="shrink-0 rounded-full bg-gold-500/10 px-3 py-1 text-xs font-semibold text-gold-400">
              {t("watchLabel")}
            </span>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
