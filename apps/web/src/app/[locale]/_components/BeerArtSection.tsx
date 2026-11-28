import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import Image from "next/image";
import { AnimatedSection } from "@/shared/components/animated-section-lazy";
import { ImagePlaceholder } from "@/shared/components/LoadingImage";
import { SectionLink } from "@/shared/components/section-link";

interface BeerArt {
  id: string;
  title: string;
  imageUrl: string;
}

interface BeerArtSectionProps {
  beerArts: BeerArt[];
  loading: boolean;
  content?: {
    eyebrowEn: string | null;
    eyebrowJa: string | null;
    titleEn: string | null;
    titleJa: string | null;
    descriptionEn: string | null;
    descriptionJa: string | null;
  };
}

export function BeerArtSection({ beerArts, loading, content }: BeerArtSectionProps) {
  const t = useTranslations("home");
  const locale = useLocale();
  const featuredArt = beerArts[0];
  const supportingArts = beerArts.slice(1, 3);
  const isJapanese = locale === "ja";
  const eyebrow = (isJapanese ? content?.eyebrowJa : content?.eyebrowEn) || t("beerArtEyebrow");
  const title = (isJapanese ? content?.titleJa : content?.titleEn) || t("beerArtPreview");
  const description =
    (isJapanese ? content?.descriptionJa : content?.descriptionEn) || t("beerArtDescription");

  return (
    <AnimatedSection className="overflow-hidden bg-background px-4 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {loading ? (
          <>
            <div className="aspect-[4/3] animate-pulse rounded-3xl bg-background-tertiary" />
            <div className="space-y-4">
              <div className="h-4 w-32 animate-pulse rounded bg-background-tertiary" />
              <div className="h-12 w-3/4 animate-pulse rounded bg-background-tertiary" />
              <div className="h-24 animate-pulse rounded bg-background-tertiary" />
            </div>
          </>
        ) : (
          <>
            <Link
              href="/beer-art"
              aria-label={t("beerArtCta")}
              className="group relative mx-auto block min-h-80 w-full max-w-2xl sm:min-h-[480px] lg:max-w-none"
            >
              {featuredArt ? (
                <div className="absolute inset-x-8 inset-y-0 overflow-hidden rounded-3xl border border-gold-500/20 bg-background-tertiary shadow-2xl sm:inset-x-12">
                  <Image
                    src={featuredArt.imageUrl}
                    alt={featuredArt.title}
                    fill
                    sizes="(max-width: 1024px) 90vw, 45vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <p className="absolute bottom-5 left-5 right-5 text-sm font-medium text-white">
                    {featuredArt.title}
                  </p>
                </div>
              ) : (
                <div className="absolute inset-x-8 inset-y-0 overflow-hidden rounded-3xl border border-border bg-background-tertiary sm:inset-x-12">
                  <ImagePlaceholder />
                </div>
              )}

              {supportingArts[0] && (
                <div className="absolute bottom-5 left-0 h-32 w-28 rotate-[-5deg] overflow-hidden rounded-2xl border-4 border-background shadow-xl transition-transform duration-500 group-hover:-translate-y-2 sm:h-44 sm:w-36">
                  <Image
                    src={supportingArts[0].imageUrl}
                    alt={supportingArts[0].title}
                    fill
                    sizes="144px"
                    className="object-cover"
                  />
                </div>
              )}
              {supportingArts[1] && (
                <div className="absolute right-0 top-5 h-32 w-28 rotate-[5deg] overflow-hidden rounded-2xl border-4 border-background shadow-xl transition-transform duration-500 group-hover:-translate-y-2 sm:h-44 sm:w-36">
                  <Image
                    src={supportingArts[1].imageUrl}
                    alt={supportingArts[1].title}
                    fill
                    sizes="144px"
                    className="object-cover"
                  />
                </div>
              )}
            </Link>

            <div className="text-center lg:pl-4 lg:text-left">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-gold-400">
                {eyebrow}
              </p>
              <h2 className="font-jp text-3xl font-bold leading-tight text-foreground sm:text-5xl">
                {title}
              </h2>
              <p className="mt-6 mx-auto max-w-xl text-base leading-8 text-foreground-secondary sm:text-lg lg:mx-0">
                {description}
              </p>
              <SectionLink href="/beer-art" className="mt-8">
                {t("beerArtCta")}
              </SectionLink>
            </div>
          </>
        )}
      </div>
    </AnimatedSection>
  );
}
