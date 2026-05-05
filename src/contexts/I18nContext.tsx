import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_LANGUAGE,
  DetectionSource,
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
} from '@/lib/i18n/config';
import {
  LanguageDetectionResult,
  detectLanguageFromLocation,
  getInitialLanguageDetection,
  persistLanguagePreference,
} from '@/lib/i18n/detection';
import { translate } from '@/lib/i18n/translations';

interface I18nContextType {
  language: SupportedLanguage;
  countryCode: string | null;
  detectionSource: DetectionSource;
  isDetecting: boolean;
  supportedLanguages: typeof SUPPORTED_LANGUAGES;
  setLanguage: (language: SupportedLanguage) => void;
  clearLanguagePreference: () => void;
  refreshAutoDetection: () => Promise<void>;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const applyDocumentLanguage = (language: SupportedLanguage) => {
  if (typeof document === 'undefined') return;
  const htmlLang = SUPPORTED_LANGUAGES[language]?.htmlLang ?? DEFAULT_LANGUAGE;
  document.documentElement.lang = htmlLang;
  document.documentElement.setAttribute('data-app-language', language);
};

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<LanguageDetectionResult>(() => getInitialLanguageDetection());
  const [isDetecting, setIsDetecting] = useState(true);

  useEffect(() => {
    applyDocumentLanguage(state.language);
  }, [state.language]);

  useEffect(() => {
    let isActive = true;

    const runDetection = async () => {
      try {
        const detected = await detectLanguageFromLocation();
        if (!isActive) return;
        setState((prev) => {
          if (
            prev.language === detected.language &&
            prev.countryCode === detected.countryCode &&
            prev.source === detected.source
          ) {
            return prev;
          }

          return detected;
        });
      } finally {
        if (isActive) setIsDetecting(false);
      }
    };

    runDetection();

    return () => {
      isActive = false;
    };
  }, []);

  const setLanguage = (language: SupportedLanguage) => {
    persistLanguagePreference(language);
    setState((prev) => ({
      language,
      countryCode: prev.countryCode,
      source: 'user-preference',
    }));
  };

  const clearLanguagePreference = () => {
    persistLanguagePreference(null);
    const initial = getInitialLanguageDetection();
    setState(initial);
    setIsDetecting(true);

    void detectLanguageFromLocation()
      .then((detected) => setState(detected))
      .finally(() => setIsDetecting(false));
  };

  const refreshAutoDetection = async () => {
    setIsDetecting(true);
    try {
      const detected = await detectLanguageFromLocation();
      setState(detected);
    } finally {
      setIsDetecting(false);
    }
  };

  const value: I18nContextType = {
    language: state.language,
    countryCode: state.countryCode,
    detectionSource: state.source,
    isDetecting,
    supportedLanguages: SUPPORTED_LANGUAGES,
    setLanguage,
    clearLanguagePreference,
    refreshAutoDetection,
    t: (key, fallback) => translate(state.language, key, fallback),
  };

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
