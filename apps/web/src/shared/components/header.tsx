"use client";

import { useState, useEffect, useId, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { ChevronDown, Menu, X, Phone, Globe } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

interface HeaderProps {
  initialInfo?: {
    phone?: string | null;
    logoUrl?: string | null;
    logoSubtitle?: string | null;
    name?: string | null;
  };
}

export function Header({ initialInfo }: HeaderProps) {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const moreId = useId();
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Server-provided restaurant info (no client fetch fallback)
  const phone = initialInfo?.phone || "090-1234-5678";
  const logoUrl = initialInfo?.logoUrl || "/images/logo.png";
  const logoSubtitle =
    initialInfo && "logoSubtitle" in initialInfo
      ? initialInfo.logoSubtitle || ""
      : "鉄板・もんじゃ・居酒屋";
  const restaurantName =
    initialInfo && "name" in initialInfo ? initialInfo.name || "" : "三代目土信田商店";

  useEffect(() => {
    setIsOpen(false);
    setIsMoreOpen(false);
    setIsLangOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (!moreRef.current?.contains(event.target as Node)) setIsMoreOpen(false);
      if (!langRef.current?.contains(event.target as Node)) setIsLangOpen(false);
    }

    if (isOpen || isMoreOpen || isLangOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, isMoreOpen, isLangOpen]);

  const LANGUAGE_OPTIONS = [
    { code: "ja", label: "日本語", short: "JA" },
    { code: "en", label: "English", short: "EN" },
    { code: "zh", label: "简体中文", short: "简体" },
    { code: "zh-TW", label: "繁體中文（台灣）", short: "繁體" },
    { code: "ko", label: "한국어", short: "한국어" },
    { code: "th", label: "ไทย", short: "ไทย" },
    { code: "vi", label: "Tiếng Việt", short: "VI" },
  ] as const;

  const switchLanguage = (nextLocale: string) => {
    setIsLangOpen(false);
    // Locale-aware navigation keeps the current path and swaps only the locale
    router.replace(pathname, { locale: nextLocale });
  };

  const currentLanguage =
    LANGUAGE_OPTIONS.find((option) => option.code === locale) || LANGUAGE_OPTIONS[0];

  const navItems = [
    { href: "/menu", label: t("menu") },
    { href: "/drink", label: t("drink") },
    { href: "/buffet", label: t("buffet") },
    { href: "/beer-art", label: t("beerArt") },
    { href: "/my-craft-monja", label: t("myCraftMonja") },
    { href: "/posters", label: t("posters") },
    { href: "/media-coverage", label: t("mediaCoverage") },
    { href: "/challenge", label: t("challenge") },
    { href: "/tourist", label: t("tourist") },
    { href: "/faq", label: t("faq") },
    { href: "/info", label: t("info") },
  ];
  const morePaths = new Set(["/my-craft-monja", "/posters", "/challenge", "/tourist"]);
  const primaryItems = navItems.filter(({ href }) => !morePaths.has(href));
  const moreItems = navItems.filter(({ href }) => morePaths.has(href));

  const isNavActive = (href: string) => {
    if (href === "/") {
      return pathname === "/" || pathname === "";
    }
    return pathname.endsWith(href) || pathname.includes(`${href}/`);
  };

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-1.5 sm:gap-2"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src={logoUrl}
            alt={t("siteName")}
            width={120}
            height={40}
            priority
            className="h-9 sm:h-10 w-auto object-contain flex-shrink-0"
          />
          {/* Rendered at 2x+ its display size so the badge stays crisp on retina screens */}
          <Image
            src="/images/chyotatsu.png"
            alt="ザ・プレミアム・モルツ 神泡超達人店"
            width={120}
            height={120}
            quality={90}
            priority
            className="h-8 w-8 sm:h-10 sm:w-10 object-contain flex-shrink-0"
          />
          {(logoSubtitle || restaurantName) && (
            <div className="ml-1 flex min-w-0 max-w-60 flex-col border-l-2 border-[#D10506]/70 pl-2 text-left font-jp font-medium leading-none select-none transition-colors group-hover:border-[#D10506] sm:ml-1.5 sm:pl-2.5">
              {logoSubtitle && (
                <span className="truncate text-[9px] sm:text-[10.5px] text-foreground-tertiary tracking-wider">
                  {logoSubtitle}
                </span>
              )}
              {restaurantName && (
                <span className="mt-1 truncate text-[12px] sm:text-[14px] lg:text-[15px] text-foreground font-bold tracking-tight">
                  {restaurantName}
                </span>
              )}
            </div>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden shrink-0 items-center gap-3 xl:flex 2xl:gap-5">
          {primaryItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-xs xl:text-sm whitespace-nowrap transition-colors ${
                isNavActive(item.href)
                  ? "text-gold-400 font-medium"
                  : "text-foreground-secondary hover:text-gold-400"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div
            ref={moreRef}
            className="relative"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setIsMoreOpen(true);
            }}
            onPointerLeave={(event) => {
              if (
                event.pointerType === "mouse" &&
                !event.currentTarget.contains(document.activeElement)
              ) {
                setIsMoreOpen(false);
              }
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setIsMoreOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && isMoreOpen) {
                setIsMoreOpen(false);
                moreButtonRef.current?.focus();
              }
            }}
          >
            <button
              ref={moreButtonRef}
              type="button"
              aria-expanded={isMoreOpen}
              aria-controls={moreId}
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={`flex min-h-10 items-center gap-1 whitespace-nowrap text-sm transition-colors hover:text-gold-400 ${
                moreItems.some((item) => isNavActive(item.href))
                  ? "font-medium text-gold-400"
                  : "text-foreground-secondary"
              }`}
            >
              {t("viewMore")}
              <ChevronDown
                aria-hidden="true"
                className={`size-4 ${isMoreOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id={moreId}
              hidden={!isMoreOpen}
              className="absolute right-0 top-full min-w-56 pt-2"
            >
              <div className="rounded-lg border border-border bg-background-secondary p-2 shadow-xl">
                {moreItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isNavActive(item.href) ? "page" : undefined}
                    onClick={() => setIsMoreOpen(false)}
                    className={`block rounded-md px-3 py-2 text-sm hover:bg-background-tertiary hover:text-gold-400 ${
                      isNavActive(item.href) ? "text-gold-400" : "text-foreground-secondary"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* CTA + Language Switcher + Mobile Menu Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 flex-shrink-0">
          {/* Language Switcher */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-semibold border border-border bg-background hover:bg-background-tertiary text-foreground transition-colors cursor-pointer"
              title="Switch Language"
              aria-label="Switch language"
              aria-haspopup="listbox"
              aria-expanded={isLangOpen}
            >
              <Globe className="w-3.5 h-3.5 text-gold-400" />
              <span>{currentLanguage.short}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {isLangOpen && (
              <div
                role="listbox"
                className="absolute right-0 top-full z-50 mt-2 w-48 rounded-md border border-border bg-background py-1 shadow-lg shadow-black/40"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <button
                    key={option.code}
                    role="option"
                    aria-selected={option.code === locale}
                    onClick={() => switchLanguage(option.code)}
                    className={`block w-full px-3 py-2 text-left text-xs transition-colors hover:bg-background-tertiary ${
                      option.code === locale
                        ? "font-semibold text-gold-400"
                        : "text-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <a
            href={`tel:${phone}`}
            className="flex min-h-9 shrink-0 items-center gap-2 rounded-md bg-gold-500 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-background transition-colors hover:bg-gold-600"
            title={t("phoneCall")}
            aria-label={t("phoneCall")}
          >
            <Phone className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
            <span className="hidden 2xl:inline">{t("phoneCall")}</span>
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-foreground-secondary hover:bg-background-tertiary hover:text-gold-400 transition-colors"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto bg-background-secondary border-t border-border xl:hidden">
          <nav className="max-w-7xl mx-auto px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`block py-2 transition-colors ${
                  isNavActive(item.href)
                    ? "text-gold-400 font-medium"
                    : "text-foreground-secondary hover:text-gold-400"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
