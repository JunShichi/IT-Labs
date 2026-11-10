import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { TranslationDictionary, SupportedLanguage } from './types';
import { en } from './locales/en';
import { id } from './locales/id';
import { COMPANY_CONFIG } from '../config/company.config';

const STORAGE_KEY = 'itlabs_language_preference';

/**
 * Built-in locale registries.
 * External developers can add new languages (e.g. 'es', 'de', 'fr', 'ja') by adding them here.
 */
export const LOCALES: Record<string, TranslationDictionary> = {
  en,
  id,
};

interface I18nContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
  supportedLanguages: Array<{ code: string; label: string; flag?: string }>;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export interface I18nProviderProps {
  children: ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  const supportedLanguages = useMemo(() => {
    return (
      COMPANY_CONFIG.i18n?.supportedLanguages || [
        { code: 'en', label: 'English', flag: 'EN' },
        { code: 'id', label: 'Bahasa Indonesia', flag: 'ID' },
      ]
    );
  }, []);

  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && LOCALES[stored]) {
        return stored;
      }
    } catch (e) {
      // Ignore localStorage errors
    }

    // Default language from tenant configuration
    const configDefault = COMPANY_CONFIG.i18n?.defaultLanguage;
    if (configDefault && LOCALES[configDefault]) {
      return configDefault;
    }

    return 'en';
  });

  const setLanguage = (lang: SupportedLanguage) => {
    if (LOCALES[lang]) {
      setLanguageState(lang);
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {}
    }
  };

  // Sync html lang attribute
  useEffect(() => {
    try {
      document.documentElement.lang = language;
    } catch (e) {}
  }, [language]);

  const t = useMemo(() => {
    return LOCALES[language] || LOCALES.en;
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      supportedLanguages,
    }),
    [language, t, supportedLanguages]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useTranslation = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};

