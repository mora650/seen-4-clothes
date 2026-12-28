"use client";

import React, { createContext, useContext, useEffect } from "react";
import type { Locale } from "@/types/store";

interface LanguageContextValue {
  locale: Locale;
  isRTL: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (en: string, _ar?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
    try {
      window.localStorage.removeItem("seen_locale");
    } catch {
      // ignore
    }
  }, []);

  const noop = () => {};
  const t = (en: string) => en;

  return (
    <LanguageContext.Provider
      value={{
        locale: "en",
        isRTL: false,
        setLocale: noop,
        toggleLocale: noop,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
