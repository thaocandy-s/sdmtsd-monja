import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { AnimatedSection } from "@/shared/components/animated-section-lazy";

interface OtherSectionProps {
  content?: {
    imageUrl: string | null;
    titleEn: string | null;
    titleJa: string | null;
    descriptionEn: string | null;
    descriptionJa: string | null;
  };
}

export function OtherSection({ content }: OtherSectionProps) {
  const t = useTranslations("home.other");
  const locale = useLocale();
  const isJapanese = locale === "ja";
  const title = (isJapanese ? content?.titleJa : content?.titleEn) || t("title");
  const description =
    (isJapanese ? content?.descriptionJa : content?.descriptionEn) || t("description");

  return (
    <AnimatedSection className="overflow-hidden border-t border-border bg-background px-4 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        {content?.imageUrl ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-gold-500/20 bg-background-tertiary shadow-2xl shadow-black/20">
            <Image
              src={content.imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 90vw, 50vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-gold-500/20 bg-background-tertiary">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12),transparent_65%)]" />
            <p className="relative px-6 text-center text-sm text-foreground-tertiary">
              {t("imagePlaceholder")}
            </p>
          </div>
        )}

        <div className="text-center lg:text-left">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-gold-400">
            {t("eyebrow")}
          </p>
          <h2 className="font-jp text-3xl font-bold leading-tight text-foreground sm:text-5xl">
            {title}
          </h2>
          <div className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-base leading-8 text-foreground-secondary lg:mx-0">
            {description}
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
