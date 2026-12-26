"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import {
  Language,
  LANGUAGE_STORAGE_KEY,
  broadcastLanguage,
  getTranslation,
  readStoredLanguage,
  setActiveLanguage,
  setLanguageCookie,
} from "@/core/i18n/index";
import { LANGUAGES } from "@/core/i18n/types";
import { normaliseTag } from "@/core/i18n/detect";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const SUPPORTED = new Set<string>(LANGUAGES);

function keepLanguageQueryInSync(next: Language) {
  const url = new URL(window.location.href);
  if (url.searchParams.has("lang") && url.searchParams.get("lang") !== next) {
    url.searchParams.set("lang", next);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }
}

function interpolate(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

export function LanguageProvider({
  initialLanguage = "en",
  children,
}: {
  initialLanguage?: Language;
  children: ReactNode;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  const applyLanguage = useCallback((next: Language, persist: boolean) => {
    setActiveLanguage(next);
    if (persist) {
      setLanguageCookie(next);
      broadcastLanguage(next);
      keepLanguageQueryInSync(next);
    }
    setLanguageState(next);
  }, []);

  useEffect(() => {
    const override = normaliseTag(new URLSearchParams(window.location.search).get("lang") ?? "");
    const stored = readStoredLanguage();
    const initial = stored ?? initialLanguage;

    setActiveLanguage(initial);
    if (initial !== language) setLanguageState(initial);

    if (override || !stored) {
      setLanguageCookie(initial);
      broadcastLanguage(initial);
    }

  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== LANGUAGE_STORAGE_KEY || !event.newValue) return;
      if (!SUPPORTED.has(event.newValue)) return;

      const next = event.newValue as Language;
      if (next === language) return;

      setActiveLanguage(next);
      setLanguageState(next);
      keepLanguageQueryInSync(next);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [language]);

  const setLanguage = useCallback(
    (lang: Language) => {
      if (!SUPPORTED.has(lang)) return;
      applyLanguage(lang, true);
    },
    [applyLanguage]
  );

  const t = useMemo(
    () => (key: string, vars?: Record<string, string | number>) => interpolate(getTranslation(key, language), vars),
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
