export type SupportedLanguage = 'en' | 'fr' | 'rw' | 'sw';

export type DetectionSource =
  | 'user-preference'
  | 'cached-country'
  | 'ip-geolocation'
  | 'browser-locale'
  | 'timezone'
  | 'default';

export interface LanguageConfig {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  htmlLang: string;
  flag: string;
}

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export const SUPPORTED_LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  en: { code: 'en', label: 'English', nativeLabel: 'English', htmlLang: 'en', flag: '🇬🇧' },
  fr: { code: 'fr', label: 'French', nativeLabel: 'Français', htmlLang: 'fr', flag: '🇫🇷' },
  rw: { code: 'rw', label: 'Kinyarwanda', nativeLabel: 'Ikinyarwanda', htmlLang: 'rw', flag: '🇷🇼' },
  sw: { code: 'sw', label: 'Swahili', nativeLabel: 'Kiswahili', htmlLang: 'sw', flag: '🇰🇪' },
};

export const COUNTRY_DISPLAY_NAMES: Record<string, string> = {
  RW: 'Rwanda',
  KE: 'Kenya',
  TZ: 'Tanzania',
  UG: 'Uganda',
  BI: 'Burundi',
  CD: 'DR Congo',
  SS: 'South Sudan',
  BJ: 'Benin',
  BF: 'Burkina Faso',
  CF: 'Central African Republic',
  CG: 'Congo',
  CI: "Côte d'Ivoire",
  CM: 'Cameroon',
  DJ: 'Djibouti',
  GA: 'Gabon',
  GN: 'Guinea',
  KM: 'Comoros',
  MG: 'Madagascar',
  ML: 'Mali',
  MR: 'Mauritania',
  NE: 'Niger',
  SN: 'Senegal',
  TD: 'Chad',
  TG: 'Togo',
  DZ: 'Algeria',
  MA: 'Morocco',
  TN: 'Tunisia',
  GQ: 'Equatorial Guinea',
  NG: 'Nigeria',
  GH: 'Ghana',
  SL: 'Sierra Leone',
  LR: 'Liberia',
  ET: 'Ethiopia',
  ER: 'Eritrea',
  SO: 'Somalia',
  ZM: 'Zambia',
  ZW: 'Zimbabwe',
  MZ: 'Mozambique',
  NA: 'Namibia',
  BW: 'Botswana',
  ZA: 'South Africa',
  LS: 'Lesotho',
  SZ: 'Eswatini',
  MW: 'Malawi',
  MU: 'Mauritius',
  SD: 'Sudan',
  EG: 'Egypt',
  LY: 'Libya',
  US: 'United States',
  GB: 'United Kingdom',
  CA: 'Canada',
  AU: 'Australia',
  DE: 'Germany',
  FR: 'France',
  IN: 'India',
  CN: 'China',
  JP: 'Japan',
  BR: 'Brazil',
};

export const COUNTRY_FLAGS: Record<string, string> = {
  RW: '🇷🇼', KE: '🇰🇪', TZ: '🇹🇿', UG: '🇺🇬', BI: '🇧🇮', CD: '🇨🇩', SS: '🇸🇸',
  BJ: '🇧🇯', BF: '🇧🇫', CF: '🇨🇫', CG: '🇨🇬', CI: '🇨🇮', CM: '🇨🇲', DJ: '🇩🇯',
  GA: '🇬🇦', GN: '🇬🇳', KM: '🇰🇲', MG: '🇲🇬', ML: '🇲🇱', MR: '🇲🇷', NE: '🇳🇪',
  SN: '🇸🇳', TD: '🇹🇩', TG: '🇹🇬', DZ: '🇩🇿', MA: '🇲🇦', TN: '🇹🇳', GQ: '🇬🇶',
  NG: '🇳🇬', GH: '🇬🇭', SL: '🇸🇱', LR: '🇱🇷', ET: '🇪🇹', ER: '🇪🇷', SO: '🇸🇴',
  ZM: '🇿🇲', ZW: '🇿🇼', MZ: '🇲🇿', NA: '🇳🇦', BW: '🇧🇼', ZA: '🇿🇦', LS: '🇱🇸',
  SZ: '🇸🇿', MW: '🇲🇼', MU: '🇲🇺', SD: '🇸🇩', EG: '🇪🇬', LY: '🇱🇾',
  US: '🇺🇸', GB: '🇬🇧', CA: '🇨🇦', AU: '🇦🇺', DE: '🇩🇪', FR: '🇫🇷',
  IN: '🇮🇳', CN: '🇨🇳', JP: '🇯🇵', BR: '🇧🇷',
};

export const getCountryDisplayName = (countryCode: string | null): string | null => {
  if (!countryCode) return null;
  return COUNTRY_DISPLAY_NAMES[countryCode.toUpperCase()] ?? null;
};

export const getCountryFlag = (countryCode: string | null): string | null => {
  if (!countryCode) return null;
  return COUNTRY_FLAGS[countryCode.toUpperCase()] ?? null;
};

// Central place to tune Africa language routing by country.
// Rwanda is intentionally handled as a hard override to Kinyarwanda.
export const LANGUAGE_COUNTRY_RULES = {
  rwOverride: new Set<string>(['RW']),
  swahili: new Set<string>([
    'KE', // Kenya
    'TZ', // Tanzania
    'UG', // Uganda
    'BI', // Burundi
    'CD', // DR Congo (East Africa has strong Swahili usage)
    'SS', // South Sudan (regional trade/usage)
  ]),
  french: new Set<string>([
    'BJ', 'BF', 'CF', 'CG', 'CI', 'CM', 'DJ', 'GA', 'GN', 'KM',
    'MG', 'ML', 'MR', 'NE', 'SN', 'TD', 'TG', 'CD', 'BI', 'DZ',
    'MA', 'TN', 'GQ',
  ]),
} as const;

// Timezone fallback map for cases where IP lookup is unavailable.
// Use a representative country code per zone/city for language routing.
export const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Africa/Kigali': 'RW',
  'Africa/Nairobi': 'KE',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Kampala': 'UG',
  'Africa/Bujumbura': 'BI',
  'Africa/Kinshasa': 'CD',
  'Africa/Lubumbashi': 'CD',
  'Africa/Juba': 'SS',
  'Africa/Khartoum': 'SD',
  'Africa/Cairo': 'EG',
  'Africa/Tripoli': 'LY',
  'Africa/Tunis': 'TN',
  'Africa/Algiers': 'DZ',
  'Africa/Casablanca': 'MA',
  'Africa/Ndjamena': 'TD',
  'Africa/Douala': 'CM',
  'Africa/Bangui': 'CF',
  'Africa/Brazzaville': 'CG',
  'Africa/Libreville': 'GA',
  'Africa/Porto-Novo': 'BJ',
  'Africa/Lome': 'TG',
  'Africa/Ouagadougou': 'BF',
  'Africa/Bamako': 'ML',
  'Africa/Niamey': 'NE',
  'Africa/Conakry': 'GN',
  'Africa/Dakar': 'SN',
  'Africa/Nouakchott': 'MR',
  'Africa/Abidjan': 'CI',
  'Africa/Lagos': 'NG',
  'Africa/Accra': 'GH',
  'Africa/Freetown': 'SL',
  'Africa/Monrovia': 'LR',
  'Africa/Addis_Ababa': 'ET',
  'Africa/Asmara': 'ER',
  'Africa/Djibouti': 'DJ',
  'Africa/Mogadishu': 'SO',
  'Africa/Lusaka': 'ZM',
  'Africa/Harare': 'ZW',
  'Africa/Maputo': 'MZ',
  'Africa/Windhoek': 'NA',
  'Africa/Gaborone': 'BW',
  'Africa/Johannesburg': 'ZA',
  'Africa/Maseru': 'LS',
  'Africa/Mbabane': 'SZ',
  'Africa/Blantyre': 'MW',
  'Africa/Antananarivo': 'MG',
  'Africa/Mauritius': 'MU',
};

export const I18N_STORAGE_KEYS = {
  languagePreference: 'i18n.languagePreference',
  detectedCountryCode: 'i18n.detectedCountryCode',
} as const;

export const isSupportedLanguage = (value: string | null | undefined): value is SupportedLanguage => {
  if (!value) return false;
  return value in SUPPORTED_LANGUAGES;
};

export const normalizeCountryCode = (value: string | null | undefined): string | null => {
  if (!value) return null;
  const normalized = value.trim().toUpperCase();
  return normalized.length === 2 ? normalized : null;
};

export const resolveLanguageFromCountry = (countryCode?: string | null): SupportedLanguage => {
  const code = normalizeCountryCode(countryCode);

  if (!code) return DEFAULT_LANGUAGE;
  if (LANGUAGE_COUNTRY_RULES.rwOverride.has(code)) return 'rw';
  if (LANGUAGE_COUNTRY_RULES.swahili.has(code)) return 'sw';
  if (LANGUAGE_COUNTRY_RULES.french.has(code)) return 'fr';

  return DEFAULT_LANGUAGE;
};

