"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";
import { AnimatedSection } from "@/shared/components/animated-section-lazy";
import { formatPriceWithTax } from "@resto-hub/utils";
import { SectionLink } from "@/shared/components/section-link";

interface Food {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isPopular: boolean;
}

interface PopularMenuSectionProps {
  popularFoods: Food[];
  loading: boolean;
  taxRate: number;
}

export function PopularMenuSection({ popularFoods, loading, taxRate }: PopularMenuSectionProps) {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () =>
      setEdges({
        start: element.scrollLeft <= 1,
        end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 1,
      });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [loading, popularFoods.length]);

  function slide(direction: number) {
    const element = track.current;
    const card = element?.firstElementChild;
    if (!element || !card) return;
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <AnimatedSection className="bg-background px-4 py-20 text-center">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl font-jp font-bold text-gold-400 text-center mb-12">
          {t("popularMenu")}
        </h2>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-background-secondary border border-border rounded-lg p-6 text-center"
              >
                <div className="h-48 bg-background-tertiary rounded-lg mb-4 animate-pulse" />
                <div className="h-5 bg-background-tertiary rounded animate-pulse mb-2" />
                <div className="h-4 bg-background-tertiary rounded animate-pulse w-1/2 mx-auto" />
              </div>
            ))}
          </div>
        ) : popularFoods.length === 0 ? (
          <p className="text-center text-foreground-secondary py-8">{t("noPopularFoods")}</p>
        ) : (
          <div
            ref={track}
            aria-label={t("popularMenu")}
            className="grid snap-x snap-mandatory auto-cols-[85%] grid-flow-col gap-6 overflow-x-auto pb-4 sm:auto-cols-[calc((100%-1.5rem)/2)] lg:auto-cols-[calc((100%-3rem)/3)]"
          >
            {popularFoods.map((food, index) => (
              <Link
                key={food.id}
                href={`/menu/${food.id}`}
                className="group snap-start bg-background-secondary border border-border rounded-lg overflow-hidden hover:border-gold-500/50 transition-all"
              >
                <div className="relative h-48 overflow-hidden bg-[#211c15]">
                  {food.imageUrl ? (
                    <LoadingImage
                      src={food.imageUrl}
                      alt={food.name}
                      backdrop
                      width={400}
                      height={200}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="z-[1] w-full h-full object-contain p-2 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <ImagePlaceholder />
                  )}
                  <div className="absolute top-2 left-2 w-8 h-8 rounded-full bg-gold-500 flex items-center justify-center text-background font-bold">
                    {index + 1}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-foreground group-hover:text-gold-400 transition-colors">
                    {food.name}
                  </h3>
                  {food.description && (
                    <p className="text-sm text-foreground-secondary mt-1 line-clamp-2">
                      {food.description}
                    </p>
                  )}
                  <p className="text-gold-400 font-bold mt-2 text-sm">
                    {formatPriceWithTax(food.price, taxRate)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
        {(!edges.start || !edges.end) && (
          <div className="mt-3 flex justify-center gap-3">
            {[-1, 1].map((direction) => {
              const Icon = direction < 0 ? ChevronLeft : ChevronRight;
              return (
                <button
                  key={direction}
                  type="button"
                  onClick={() => slide(direction)}
                  aria-label={tc(direction < 0 ? "previous" : "next")}
                  disabled={direction < 0 ? edges.start : edges.end}
                  className="rounded-full border border-border p-2 text-gold-400 disabled:opacity-40"
                >
                  <Icon aria-hidden="true" className="size-5" />
                </button>
              );
            })}
          </div>
        )}
        <div className="text-center mt-8">
          <SectionLink href="/menu">{tc("viewAll")}</SectionLink>
        </div>
      </div>
    </AnimatedSection>
  );
}
