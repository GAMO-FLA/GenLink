import { DEFAULT_LANGUAGE, type SupportedLanguage, SUPPORTED_LANGUAGES } from '@/lib/i18n/config';
import { coreTranslations } from '@/lib/i18n/resources/core';
import { pagesTranslations } from '@/lib/i18n/resources/pages';
import { featuresTranslations } from '@/lib/i18n/resources/features';

type TranslationLeaf = string;
type TranslationNode = {
  [key: string]: TranslationLeaf | TranslationNode;
};

type TranslationDictionary = Record<SupportedLanguage, TranslationNode>;

const mergeDeep = (target: Record<string, unknown>, ...sources: Record<string, unknown>[]): Record<string, unknown> => {
  for (const source of sources) {
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        target[key] = mergeDeep(
          (target[key] as Record<string, unknown>) || {},
          source[key] as Record<string, unknown>,
        );
      } else {
        target[key] = source[key];
      }
    }
  }
  return target;
};

const buildTranslations = (): TranslationDictionary => {
  const dict = {} as TranslationDictionary;

  for (const lang of Object.keys(SUPPORTED_LANGUAGES) as SupportedLanguage[]) {
    dict[lang] = {
      common: mergeDeep(
        {},
        coreTranslations[lang] ?? {},
        pagesTranslations[lang] ?? {},
        featuresTranslations[lang] ?? {},
      ) as TranslationNode,
    };
  }

  return dict;
};

export const translations: TranslationDictionary = buildTranslations();

const getNestedValue = (node: TranslationNode | string | undefined, path: string[]): string | null => {
  if (!node) return null;
  if (typeof node === 'string') return path.length === 0 ? node : null;
  if (path.length === 0) return null;

  const [segment, ...rest] = path;
  return getNestedValue(node[segment], rest);
};

export const translate = (
  language: SupportedLanguage,
  key: string,
  fallback?: string,
): string => {
  const path = key.split('.').filter(Boolean);

  const direct = getNestedValue(translations[language], path);
  if (direct) return direct;

  const fallbackEn = getNestedValue(translations[DEFAULT_LANGUAGE], path);
  if (fallbackEn) return fallbackEn;

  return fallback ?? key;
};
