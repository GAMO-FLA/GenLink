import {
  DEFAULT_LANGUAGE,
  DetectionSource,
  I18N_STORAGE_KEYS,
  SupportedLanguage,
  TIMEZONE_TO_COUNTRY,
  isSupportedLanguage,
  normalizeCountryCode,
  resolveLanguageFromCountry,
} from '@/lib/i18n/config';

export interface LanguageDetectionResult {
  language: SupportedLanguage;
  countryCode: string | null;
  source: DetectionSource;
}

interface IpResponseShape {
  country_code?: string;
  countryCode?: string;
}

const IP_GEO_ENDPOINTS = [
  'https://ipwho.is/',
  'https://ipapi.co/json/',
];

const readStoredLanguagePreference = (): SupportedLanguage | null => {
  const stored = localStorage.getItem(I18N_STORAGE_KEYS.languagePreference);
  return isSupportedLanguage(stored) ? stored : null;
};

const readCachedCountryCode = (): string | null => {
  return normalizeCountryCode(localStorage.getItem(I18N_STORAGE_KEYS.detectedCountryCode));
};

const extractCountryFromBrowserLocales = (): string | null => {
  if (typeof navigator === 'undefined') return null;

  const locales = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  for (const locale of locales) {
    if (!locale) continue;

    const parts = locale.replace('_', '-').split('-');
    const region = parts.slice(1).find((part) => /^[A-Z]{2}$/i.test(part));
    const countryCode = normalizeCountryCode(region);

    if (countryCode) return countryCode;
  }

  return null;
};

const extractCountryFromTimezone = (): string | null => {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timezone) return null;
    return normalizeCountryCode(TIMEZONE_TO_COUNTRY[timezone]);
  } catch {
    return null;
  }
};

const fetchIpCountryCode = async (): Promise<string | null> => {
  for (const endpoint of IP_GEO_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 1500);

      const response = await fetch(endpoint, {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      window.clearTimeout(timeout);

      if (!response.ok) {
        continue;
      }

      const data = (await response.json()) as IpResponseShape;
      const countryCode = normalizeCountryCode(data.country_code || data.countryCode);

      if (countryCode) {
        localStorage.setItem(I18N_STORAGE_KEYS.detectedCountryCode, countryCode);
        return countryCode;
      }
    } catch {
      // Ignore and continue with local fallbacks.
    }
  }

  return null;
};

export const getInitialLanguageDetection = (): LanguageDetectionResult => {
  const userPreference = readStoredLanguagePreference();
  if (userPreference) {
    return {
      language: userPreference,
      countryCode: readCachedCountryCode(),
      source: 'user-preference',
    };
  }

  const cachedCountry = readCachedCountryCode();
  if (cachedCountry) {
    return {
      language: resolveLanguageFromCountry(cachedCountry),
      countryCode: cachedCountry,
      source: 'cached-country',
    };
  }

  const localeCountry = extractCountryFromBrowserLocales();
  if (localeCountry) {
    return {
      language: resolveLanguageFromCountry(localeCountry),
      countryCode: localeCountry,
      source: 'browser-locale',
    };
  }

  const timezoneCountry = extractCountryFromTimezone();
  if (timezoneCountry) {
    return {
      language: resolveLanguageFromCountry(timezoneCountry),
      countryCode: timezoneCountry,
      source: 'timezone',
    };
  }

  return {
    language: DEFAULT_LANGUAGE,
    countryCode: null,
    source: 'default',
  };
};

export const detectLanguageFromLocation = async (): Promise<LanguageDetectionResult> => {
  const userPreference = readStoredLanguagePreference();
  if (userPreference) {
    return {
      language: userPreference,
      countryCode: readCachedCountryCode(),
      source: 'user-preference',
    };
  }

  const ipCountry = await fetchIpCountryCode();
  if (ipCountry) {
    return {
      language: resolveLanguageFromCountry(ipCountry),
      countryCode: ipCountry,
      source: 'ip-geolocation',
    };
  }

  return getInitialLanguageDetection();
};

export const persistLanguagePreference = (language: SupportedLanguage | null) => {
  if (language) {
    localStorage.setItem(I18N_STORAGE_KEYS.languagePreference, language);
    return;
  }

  localStorage.removeItem(I18N_STORAGE_KEYS.languagePreference);
};
