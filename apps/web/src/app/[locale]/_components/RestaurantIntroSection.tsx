"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { AnimatedSection } from "@/shared/components/animated-section-lazy";
import { ImagePlaceholder } from "@/shared/components/LoadingImage";
import { SectionLink } from "@/shared/components/section-link";

interface RestaurantIntroSectionProps {
  title: string;
  description: string | null;
  imageUrl: string | null;
}

export function RestaurantIntroSection({
  title,
  description,
  imageUrl,
}: RestaurantIntroSectionProps) {
  const t = useTranslations("home");
  const common = useTranslations("common");
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const descriptionId = useId();

  useEffect(() => {
    const descriptionElement = descriptionRef.current;
    if (!descriptionElement) return;

    const updateOverflow = () => {
      if (expanded) return;
      setOverflowing(descriptionElement.scrollHeight > descriptionElement.clientHeight + 1);
    };
    updateOverflow();
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(descriptionElement);
    return () => observer.disconnect();
  }, [description, expanded]);

  return (
    <AnimatedSection className="bg-background-secondary px-4 py-16 sm:py-20">
      <div className="max-w-7xl mx-auto grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative min-h-72 sm:min-h-96 overflow-hidden rounded-2xl border border-border bg-background-tertiary shadow-xl">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 hover:scale-105"
            />
          ) : (
            <ImagePlaceholder />
          )}
        </div>

        <div className="text-center lg:text-left">
          <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-gold-400 uppercase">
            {t("restaurantIntro")}
          </p>
          <h2 className="text-3xl sm:text-4xl font-jp font-bold text-foreground leading-tight">
            {title || t("restaurantIntro")}
          </h2>
          <p
            id={descriptionId}
            ref={descriptionRef}
            className={`mx-auto mt-5 max-w-prose text-left text-foreground-secondary leading-8 whitespace-pre-line lg:mx-0 ${
              expanded ? "" : "line-clamp-[10]"
            }`}
          >
            {description || t("restaurantIntro")}
          </p>
          <div className="mx-auto mt-3 flex max-w-prose flex-col items-start gap-4 lg:mx-0">
            {(overflowing || expanded) && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-gold-400 transition-colors hover:text-gold-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400"
                aria-controls={descriptionId}
                aria-expanded={expanded}
              >
                {expanded ? common("showLess") : common("viewMore")}
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
                />
              </button>
            )}
            <SectionLink href="/info" className="mt-1">
              {common("info")}
            </SectionLink>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
