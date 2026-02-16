import { createContext, useCallback, useContext, useEffect, useState, useMemo } from "react";
import type { ReactNode } from "react";
import { translations, BOOKS } from "./translations";
import type { Locale, TranslationKey } from "./translations";
import { getSystem, GameSystemId, type BookDefinition } from "@/systems";

const STORAGE_KEY = "lone-cat-locale";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
  bookName: (vol: number) => string;
  books: typeof BOOKS; // Legacy - still supports old format
  getSystemBooks: (systemId: GameSystemId) => BookDefinition[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

function loadLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "cs") return stored;
  } catch {}
  // Default to browser language or English
  if (typeof navigator !== "undefined" && navigator.language.startsWith("cs")) {
    return "cs";
  }
  return "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(loadLocale);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem(STORAGE_KEY, newLocale);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[locale][key] ?? translations.en[key] ?? key;
    },
    [locale],
  );

  const bookName = useCallback(
    (vol: number): string => {
      // Legacy function - still works for LW books
      const lwSystem = getSystem(GameSystemId.LoneWolf);
      const books = lwSystem.getBooks(locale);
      const book = books.find(b => b.vol === vol);
      return book?.name ?? `Book ${vol}`;
    },
    [locale],
  );

  const getSystemBooks = useCallback(
    (systemId: GameSystemId): BookDefinition[] => {
      const system = getSystem(systemId);
      return system.getBooks(locale);
    },
    [locale],
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, bookName, books: BOOKS, getSystemBooks }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}
