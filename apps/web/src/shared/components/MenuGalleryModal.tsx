"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react";

interface MenuGalleryModalProps {
  images: string[];
  logoUrl?: string | null;
  title: string;
  description: string;
  triggerLabel: string;
  closeLabel: string;
  variant?: "primary" | "footer";
}

export function MenuGalleryModal({
  images,
  logoUrl,
  title,
  description,
  triggerLabel,
  closeLabel,
  variant = "primary",
}: MenuGalleryModalProps) {
  const t = useTranslations("common");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageStatus, setImageStatus] = useState<"loading" | "loaded" | "error">("loading");
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const minSwipeDistance = 40;

  const showPrevious = () => {
    setSelectedIndex((current) => (current - 1 + images.length) % images.length);
  };

  const showNext = () => {
    setSelectedIndex((current) => (current + 1) % images.length);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (!touchStart.current) return;

    const touch = event.changedTouches[0];
    const deltaX = touchStart.current.x - touch.clientX;
    const deltaY = touchStart.current.y - touch.clientY;
    touchStart.current = null;

    // Only treat predominantly horizontal gestures as page navigation.
    if (Math.abs(deltaX) < minSwipeDistance || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    if (deltaX > 0) {
      showNext();
    } else {
      showPrevious();
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
      if (event.key === "ArrowLeft") {
        setSelectedIndex((current) => (current - 1 + images.length) % images.length);
      }
      if (event.key === "ArrowRight") {
        setSelectedIndex((current) => (current + 1) % images.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [images.length, isOpen]);

  useEffect(() => {
    setImageStatus("loading");
  }, [selectedIndex, images]);

  if (images.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={
          variant === "primary"
            ? "group inline-flex items-center gap-2.5 rounded-full border border-gold-400/40 bg-gradient-to-r from-gold-500/20 to-gold-400/5 px-5 py-2.5 text-sm font-semibold text-gold-300 shadow-[0_10px_35px_-15px_rgba(212,175,55,0.65)] transition-all hover:-translate-y-0.5 hover:border-gold-400 hover:from-gold-500/30 hover:text-gold-200"
            : "group flex items-center gap-2 text-sm text-foreground-secondary transition-colors hover:text-gold-400"
        }
      >
        <BookOpen
          className="size-4 transition-transform group-hover:scale-110"
          aria-hidden="true"
        />
        {triggerLabel}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-gallery-title"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#11100e] shadow-[0_30px_100px_rgba(0,0,0,0.7)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-gold-500/10 to-transparent" />

            <header className="relative flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8 sm:py-5">
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-400">
                  Digital menu
                </p>
                <h2 id="menu-gallery-title" className="text-xl font-bold text-white sm:text-2xl">
                  {title}
                </h2>
                <p className="mt-1 max-w-2xl text-xs text-white/55 sm:text-sm">{description}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="shrink-0 rounded-full border border-white/10 bg-white/5 p-2.5 text-white/70 transition-all hover:rotate-90 hover:border-gold-400/50 hover:text-gold-300"
                aria-label={closeLabel}
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-20 sm:py-6">
              <div
                className="relative h-full w-full select-none touch-pan-y overflow-hidden rounded-2xl border border-white/10 bg-black/35 shadow-inner"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {imageStatus !== "loaded" && (
                  <div
                    className={`absolute inset-0 z-10 flex items-center justify-center overflow-hidden bg-[#181612] ${
                      imageStatus === "loading" ? "animate-pulse" : ""
                    }`}
                    role="status"
                    aria-label={imageStatus === "error" ? "Image unavailable" : "Loading image"}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gold-500/5 via-white/[0.03] to-transparent" />
                    <div className="absolute -left-1/3 top-0 h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent animate-[pulse_1.8s_ease-in-out_infinite]" />
                    <div className="relative flex flex-col items-center gap-4 px-6 text-center">
                      <div className="flex h-24 w-40 items-center justify-center rounded-2xl border border-gold-400/15 bg-black/20 p-5 shadow-2xl sm:h-32 sm:w-52">
                        <Image
                          src={logoUrl || "/images/logo.png"}
                          alt=""
                          width={220}
                          height={120}
                          className="max-h-full w-auto object-contain opacity-55 grayscale"
                        />
                      </div>
                      {imageStatus === "error" && (
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/35">
                          Image unavailable
                        </p>
                      )}
                    </div>
                  </div>
                )}
                <Image
                  key={images[selectedIndex]}
                  src={images[selectedIndex]}
                  alt={`${title} - ${selectedIndex + 1}`}
                  fill
                  sizes="(max-width: 1024px) 96vw, 1000px"
                  className={`object-contain p-1 transition-opacity duration-300 sm:p-3 ${
                    imageStatus === "loaded" ? "opacity-100" : "opacity-0"
                  }`}
                  onLoad={() => setImageStatus("loaded")}
                  onError={() => setImageStatus("error")}
                  priority
                />
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevious}
                    className="absolute left-4 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/15 bg-black/50 p-3 text-white/75 shadow-xl backdrop-blur transition-all hover:border-gold-400/60 hover:bg-gold-500/15 hover:text-gold-300 sm:block"
                    aria-label={t("previous")}
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/15 bg-black/50 p-3 text-white/75 shadow-xl backdrop-blur transition-all hover:border-gold-400/60 hover:bg-gold-500/15 hover:text-gold-300 sm:block"
                    aria-label={t("next")}
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}
            </div>

            <footer className="relative flex items-center justify-between border-t border-white/10 px-5 py-3 sm:px-8">
              <button
                type="button"
                onClick={showPrevious}
                disabled={images.length <= 1}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-white/65 transition-colors hover:bg-white/5 hover:text-gold-300 disabled:invisible sm:hidden"
              >
                <ChevronLeft className="size-4" />
                {t("previous")}
              </button>

              <div className="flex flex-1 items-center justify-center gap-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      selectedIndex === index
                        ? "w-7 bg-gold-400"
                        : "w-1.5 bg-white/25 hover:bg-white/50"
                    }`}
                    aria-label={`${title} ${index + 1}`}
                  />
                ))}
              </div>

              <span className="min-w-12 text-right text-xs font-medium tabular-nums text-white/45">
                {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </span>

              <button
                type="button"
                onClick={showNext}
                disabled={images.length <= 1}
                className="ml-2 flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-white/65 transition-colors hover:bg-white/5 hover:text-gold-300 disabled:invisible sm:hidden"
              >
                {t("next")}
                <ChevronRight className="size-4" />
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}
