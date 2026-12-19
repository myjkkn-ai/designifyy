import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  DESIGNIFY_LANGUAGES,
  getLanguage,
  isDesignifyLanguage,
  translate,
  type DesignifyLanguage,
  type DesignifyMessage,
} from "@/lib/designify-i18n";

const LANGUAGE_STORAGE_KEY = "designify-language";

type LanguageContextValue = {
  language: DesignifyLanguage;
  setLanguage: (language: DesignifyLanguage) => void;
  t: (message: DesignifyMessage) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<DesignifyLanguage>("en");

  const setLanguage = useCallback((nextLanguage: DesignifyLanguage) => {
    setLanguageState(nextLanguage);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // Profile preferences persist language choices for signed-in students.
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isDesignifyLanguage(saved)) setLanguageState(saved);
    } catch {
      // The signed-in profile remains the durable source when browser storage is unavailable.
    }
  }, []);

  useEffect(() => {
    const selected = getLanguage(language);
    document.documentElement.lang = selected.htmlLang;
    document.documentElement.dir = language === "ar" || language === "ur" ? "rtl" : "ltr";
  }, [language]);

  const t = useCallback((message: DesignifyMessage) => translate(language, message), [language]);
  const value = useMemo<LanguageContextValue>(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is required to use the Designify language settings.");
  return context;
}

export function LanguageSelector({ id = "designify-language", className = "", onChange }: { id?: string; className?: string; onChange?: (language: DesignifyLanguage) => void }) {
  const { language, setLanguage, t } = useLanguage();
  return (
    <label className={`language-picker ${className}`} htmlFor={id}>
      <span>{t("language")}</span>
      <select id={id} value={language} onChange={(event) => {
        const next = event.target.value;
        if (isDesignifyLanguage(next)) {
          setLanguage(next);
          onChange?.(next);
        }
      }}>
        {DESIGNIFY_LANGUAGES.map((entry) => (
          <option value={entry.code} key={entry.code}>{entry.nativeName} — {entry.name}</option>
        ))}
      </select>
    </label>
  );
}