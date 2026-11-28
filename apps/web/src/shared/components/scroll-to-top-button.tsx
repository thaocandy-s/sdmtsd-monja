"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";

const SHOW_AFTER_PX = 600;

export function ScrollToTopButton() {
  const t = useTranslations("common");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setIsVisible(window.scrollY > SHOW_AFTER_PX);

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });

    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      title={t("backToTop")}
      aria-label={t("backToTop")}
      className={`fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5rem)] right-6 z-40 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background-secondary/95 text-gold-400 shadow-lg shadow-black/40 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/60 hover:bg-background-tertiary active:scale-95 lg:bottom-6 lg:rounded-full ${
        isVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
