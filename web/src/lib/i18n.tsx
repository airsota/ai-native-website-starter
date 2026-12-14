"use client";

import React, { createContext, useContext, useState } from "react";
import type { Locale } from "./siteConfig";

interface LocaleCtxValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: (en: string, zh: string) => string;
}

const LocaleContext = createContext<LocaleCtxValue>({
  locale: "en",
  setLocale: () => {},
  t: (en) => en,
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const t = (en: string, zh: string) => (locale === "zh" ? zh : en);
  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleCtxValue {
  return useContext(LocaleContext);
}
