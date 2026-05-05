export {
  type SupportedLanguage,
  type DetectionSource,
  type LanguageConfig,
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  COUNTRY_DISPLAY_NAMES,
  COUNTRY_FLAGS,
  LANGUAGE_COUNTRY_RULES,
  TIMEZONE_TO_COUNTRY,
  I18N_STORAGE_KEYS,
  isSupportedLanguage,
  normalizeCountryCode,
  resolveLanguageFromCountry,
  getCountryDisplayName,
  getCountryFlag,
} from './config';

export {
  type LanguageDetectionResult,
  getInitialLanguageDetection,
  detectLanguageFromLocation,
  persistLanguagePreference,
} from './detection';

export { translations, translate } from './translations';

export { coreTranslations } from './resources/core';
export { pagesTranslations } from './resources/pages';
export { featuresTranslations } from './resources/features';
