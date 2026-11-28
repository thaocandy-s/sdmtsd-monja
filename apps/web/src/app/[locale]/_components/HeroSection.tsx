"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  showLogo?: boolean;
}

interface HeroSectionProps {
  initialBanners?: Banner[];
}

export function HeroSection({ initialBanners }: HeroSectionProps) {
  const t = useTranslations("home");
  const locale = useLocale();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Client-side translation helper for default banners
  const translateBanner = (title: string, subtitle: string | null) => {
    if (locale === "ja") return { title, subtitle };

    // English translation mappings
    if (title === "鉄板・もんじゃ・居酒屋 三代目土信田商店") {
      return {
        title: "Teppan, Monja, Izakaya - Sandaime Toshida Shouten",
        subtitle:
          "Iidabashi Monja! Once you eat it, you'll be hooked! Enjoy traditional, authentic Monja without traveling to Tsukishima.",
      };
    }
    if (title === "昔ながらの本格派もんじゃ") {
      return {
        title: "Traditional & Authentic Monjayaki",
        subtitle:
          "We offer a wide variety of Izakaya menu items and beverages. Conveniently located near Iidabashi, Suidobashi, and Kudanshita stations!",
      };
    }
    if (title === "名物 泡アート超達人ビール") {
      return {
        title: "Famous Foam-Art Premium Draft Beer",
        subtitle:
          "Indulge in delicious Monjayaki paired with our signature sours and masterfully poured draft beers.",
      };
    }

    return { title, subtitle };
  };

  const formatBanners = (rawBanners: Banner[]) => {
    return rawBanners.map((b, index) => {
      const { title: translatedTitle, subtitle: translatedSubtitle } = translateBanner(
        b.title,
        b.subtitle
      );
      return {
        ...b,
        title: translatedTitle,
        subtitle: translatedSubtitle,
        showLogo:
          index === 0 &&
          (b.title.includes("三代目土信田商店") ||
            b.title.includes("Toshida Shouten") ||
            translatedTitle.includes("Toshida Shouten")),
      };
    });
  };

  const [banners, setBanners] = useState<Banner[]>(() => {
    if (initialBanners && initialBanners.length > 0) {
      return formatBanners(initialBanners);
    }
    return [];
  });

  useEffect(() => {
    if (initialBanners && initialBanners.length > 0) {
      setBanners(formatBanners(initialBanners));
      return;
    }
    fetch("/api/banners")
      .then((res) => res.json())
      .then((data) => {
        const activeBanners = (data?.data || []).filter((b: any) => b.isActive);
        if (activeBanners.length > 0) {
          setBanners(formatBanners(activeBanners));
        } else {
          setBanners([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load banners:", err);
        setBanners([]);
      });
  }, [locale, initialBanners]);

  // Autoplay
  useEffect(() => {
    if (banners.length <= 1 || isHovered) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length, isHovered]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  // Touch swiping handlers for mobile devices (refs — drag tracking needs no re-render)
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (touchStart.current === null || touchEnd.current === null) return;
    const distance = touchStart.current - touchEnd.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }
  };

  // Mouse drag swiping handlers for desktop (refs — drag tracking needs no re-render)
  const mouseDownStart = useRef<number | null>(null);
  const mouseDragEnd = useRef<number | null>(null);

  const onMouseDown = (e: React.MouseEvent) => {
    mouseDragEnd.current = null;
    mouseDownStart.current = e.clientX;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (mouseDownStart.current === null) return;
    mouseDragEnd.current = e.clientX;
  };

  const onMouseUp = () => {
    if (mouseDownStart.current === null || mouseDragEnd.current === null) {
      mouseDownStart.current = null;
      return;
    }
    const distance = mouseDownStart.current - mouseDragEnd.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }
    mouseDownStart.current = null;
  };

  const onMouseLeave = () => {
    setIsHovered(false);
    mouseDownStart.current = null;
  };

  if (banners.length === 0) {
    // Basic fallback header if database banners are empty or deleted
    return (
      <section className="relative min-h-[80vh] flex items-center justify-center bg-wood-pattern select-none">
        <div className="text-center px-4 z-20">
          <div className="mb-6 flex justify-center">
            <div className="bg-background-secondary/80 backdrop-blur-md p-3 rounded-full border border-border/40 shadow-xl max-w-[100px]">
              <Image
                src="/images/logo.png"
                alt="Logo"
                width={100}
                height={100}
                className="w-full h-auto"
                draggable={false}
              />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-jp font-bold text-gold-400 mb-6 drop-shadow-lg">
            {locale === "ja" ? "三代目土信田商店" : "Sandaime Toshida Shouten"}
          </h1>
          <p className="text-lg md:text-xl text-foreground-secondary max-w-2xl mx-auto drop-shadow-md font-medium">
            {locale === "ja" ? "鉄板・もんじゃ・居酒屋" : "Teppanyaki, Monja, Izakaya"}
          </p>
        </div>
        <div className="absolute inset-0 bg-black/60 z-10" />
      </section>
    );
  }

  return (
    <section
      className="relative w-full overflow-hidden bg-black py-4 sm:py-8 lg:py-10 touch-pan-y select-none cursor-grab active:cursor-grabbing"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
    >
      {/* Blurred Backdrop (same image as the active slide) */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={banner.imageUrl}
              alt=""
              fill
              loading={index === 0 ? "eager" : "lazy"}
              sizes="100vw"
              draggable={false}
              className="object-cover object-center scale-110 blur-2xl"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Contained Banner */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative w-full aspect-[4/5] sm:aspect-[4/3] md:aspect-[16/9] lg:aspect-[21/9] overflow-hidden rounded-2xl border border-border/40 shadow-2xl">
          {banners.map((banner, index) => {
            const isActive = index === currentIndex;
            return (
              <div
                key={banner.id}
                className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                {/* Image with Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/50 z-10" />
                <Image
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  priority={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(min-width: 1280px) 1216px, 100vw"
                  draggable={false}
                  className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-[6000ms] ease-out pointer-events-none"
                  style={{
                    transform: isActive ? "scale(1)" : "scale(1.05)",
                  }}
                />

                {/* Text Content Overlay */}
                <div className="absolute inset-0 z-25 flex flex-col items-center justify-center text-center px-6 md:px-20 max-w-4xl mx-auto">
                  {banner.showLogo && (
                    <div className="mb-4 md:mb-6 flex justify-center animate-fade-in">
                      <div className="bg-background-secondary/80 backdrop-blur-md p-3 rounded-full border border-border/40 shadow-xl max-w-[80px] md:max-w-[120px]">
                        <Image
                          src="/images/logo.png"
                          alt="Logo"
                          width={120}
                          height={120}
                          className="w-full h-auto"
                          draggable={false}
                        />
                      </div>
                    </div>
                  )}

                  {banner.title && (
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-jp font-bold text-gold-400 mb-4 md:mb-6 drop-shadow-lg tracking-wide leading-tight">
                      {banner.title}
                    </h1>
                  )}

                  {banner.subtitle && (
                    <p className="text-base md:text-lg lg:text-xl text-foreground-secondary max-w-2xl mx-auto drop-shadow-md leading-relaxed font-medium">
                      {banner.subtitle}
                    </p>
                  )}
                </div>

                {banner.ctaLabel && banner.ctaUrl && (
                  <div className="absolute right-4 bottom-12 md:right-8 md:bottom-8 z-30 animate-fade-in pointer-events-auto">
                    <a
                      href={banner.ctaUrl}
                      className="group relative inline-flex items-center gap-2.5 px-6 py-3 md:px-8 md:py-3.5 rounded-full text-sm md:text-base font-bold font-jp text-gold-300 bg-background/85 hover:bg-gold-500 hover:text-background border-2 border-gold-400 hover:border-gold-500 shadow-[0_4px_25px_rgba(201,169,110,0.35)] hover:shadow-[0_6px_30px_rgba(201,169,110,0.6)] transform hover:-translate-y-0.5 hover:scale-[1.03] active:translate-y-0 transition-all duration-300 backdrop-blur-md cursor-pointer tracking-wider"
                    >
                      <span className="font-bold text-gold-300 group-hover:text-background transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                        {banner.ctaLabel}
                      </span>
                      <ArrowRight className="w-4.5 h-4.5 text-gold-300 group-hover:text-background group-hover:translate-x-1 transition-all duration-200 stroke-[2.5]" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}

          {/* Navigation Arrows (Desktop Only) */}
          {banners.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/40 hover:bg-gold-500 text-foreground hover:text-background border border-border/40 hover:border-gold-500 transition-all focus:outline-none items-center justify-center"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={handleNext}
                className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/40 hover:bg-gold-500 text-foreground hover:text-background border border-border/40 hover:border-gold-500 transition-all focus:outline-none items-center justify-center"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Slide Indicators / Dots */}
          {banners.length > 1 && (
            <div className="absolute bottom-4 md:bottom-6 left-0 right-0 z-30 flex justify-center gap-3">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? "w-8 bg-gold-500"
                      : "w-2.5 bg-foreground-secondary/40 hover:bg-foreground-secondary/60"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
