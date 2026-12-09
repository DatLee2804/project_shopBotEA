'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Locale, translations, TranslationDict } from '@/lib/i18n';

interface LanguageContextValue {
  locale: Locale;
  mounted: boolean;
  setLocale: (lang: Locale) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'vi',
  mounted: false,
  setLocale: () => {},
  t: translations.vi,
});

const STORAGE_KEY = 'shopbotaz_locale';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('vi');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (saved === 'vi' || saved === 'en' || saved === 'zh') {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors
    }
    setMounted(true);
  }, []);

  const setLocale = (lang: Locale) => {
    setLocaleState(lang);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  };

  return (
    <LanguageContext.Provider value={{ locale, mounted, setLocale, t: translations[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
