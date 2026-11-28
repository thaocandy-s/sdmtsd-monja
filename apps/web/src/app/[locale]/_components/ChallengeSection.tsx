import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { AnimatedSection } from "@/shared/components/animated-section-lazy";
import { SectionLink } from "@/shared/components/section-link";

interface ChallengeSectionProps {
  content?: {
    imageUrl: string | null;
    eyebrowEn: string | null;
    eyebrowJa: string | null;
    titleEn: string | null;
    titleJa: string | null;
    descriptionEn: string | null;
    descriptionJa: string | null;
  };
}

export function ChallengeSection({ content }: ChallengeSectionProps) {
  const t = useTranslations("home");
  const locale = useLocale();
  const isJapanese = locale === "ja";
  const eyebrow = (isJapanese ? content?.eyebrowJa : content?.eyebrowEn) || t("challengeEyebrow");
  const title = (isJapanese ? content?.titleJa : content?.titleEn) || t("challengeSection");
  const description =
    (isJapanese ? content?.descriptionJa : content?.descriptionEn) || t("challengeSubtitle");
  const imageUrl = content?.imageUrl || "/images/katanuki.png";

  return (
    <AnimatedSection className="overflow-hidden bg-background-secondary px-4 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="order-2 text-center lg:order-1 lg:pr-4 lg:text-left">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-gold-400">
            {eyebrow}
          </p>
          <h2 className="font-jp text-3xl font-bold leading-tight text-foreground sm:text-5xl">
            {title}
          </h2>
          <p className="mt-6 mx-auto max-w-xl text-base leading-8 text-foreground-secondary sm:text-lg lg:mx-0">
            {description}
          </p>
          <SectionLink href="/challenge" className="mt-8">
            {t("challengeCta")}
          </SectionLink>
        </div>

        <Link
          href="/challenge"
          aria-label={t("challengeCta")}
          className="group order-1 block lg:order-2"
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-gold-500/20 bg-background-tertiary shadow-2xl shadow-black/25">
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute bottom-5 right-5 flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 text-xl text-background shadow-lg transition-transform group-hover:translate-x-1">
              &rarr;
            </div>
          </div>
        </Link>
      </div>
    </AnimatedSection>
  );
}
