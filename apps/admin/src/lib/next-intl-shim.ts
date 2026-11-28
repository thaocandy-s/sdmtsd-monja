"use client";

import { createContext, createElement, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import ja from "../constants/ja";
import en from "../constants/en";

export type AdminLocale = "ja" | "en";

const LocaleContext = createContext<{
  locale: AdminLocale;
  setLocale: (locale: AdminLocale) => void;
}>({ locale: "ja", setLocale: () => undefined });

export function useLocale() {
  return useContext(LocaleContext).locale;
}

export function useSetLocale() {
  return useContext(LocaleContext).setLocale;
}

type Values = Record<string, string | number | boolean>;

export function useTranslations(namespace?: string) {
  const locale = useLocale();
  const messages = locale === "en" ? en : ja;

  return (key: string, values?: Values) => {
    const path = namespace ? `${namespace}.${key}` : key;
    const parts = path.split(".");

    let current: any = messages;
    for (const part of parts) {
      if (current && typeof current === "object") {
        current = current[part];
      } else {
        current = undefined;
        break;
      }
    }

    let message = typeof current === "string" ? current : key;

    if (values) {
      Object.entries(values).forEach(([k, v]) => {
        message = message.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      });
    }

    return message;
  };
}

export function NextIntlClientProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AdminLocale>("ja");

  useEffect(() => {
    const savedLocale = window.localStorage.getItem("admin-locale");
    if (savedLocale === "ja" || savedLocale === "en") {
      setLocaleState(savedLocale);
      document.documentElement.lang = savedLocale;
    }
  }, []);

  const value = useMemo(
    () => ({
      locale,
      setLocale: (nextLocale: AdminLocale) => {
        setLocaleState(nextLocale);
        window.localStorage.setItem("admin-locale", nextLocale);
        document.documentElement.lang = nextLocale;
      },
    }),
    [locale]
  );

  return createElement(LocaleContext.Provider, { value }, children);
}
