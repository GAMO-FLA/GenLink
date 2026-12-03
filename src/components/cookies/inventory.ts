import type { ConsentCategory } from './consent';

/**
 * Audited list of what the app actually stores or loads (see Cookie Policy).
 * Keep in sync with the code: update this file and bump CONSENT_VERSION when it changes.
 */
export interface CookieItem {
  id: string;
  name: string;
  purpose: string;
  provider: string;
  duration: string;
  type: string;
  category: ConsentCategory;
}

export const COOKIE_ITEMS: CookieItem[] = [
  {
    id: 'consent',
    name: 'genlink_cookie_consent',
    purpose: 'Remembers your cookie choices so we do not ask again.',
    provider: 'GenLink (first party)',
    duration: 'Until you clear it or the policy changes',
    type: 'Local storage',
    category: 'necessary',
  },
  {
    id: 'auth',
    name: 'firebaseLocalStorageDb',
    purpose: 'Keeps you signed in to your account (Firebase Authentication session).',
    provider: 'Google Firebase',
    duration: 'Until you sign out',
    type: 'IndexedDB',
    category: 'necessary',
  },
  {
    id: 'firebase-internal',
    name: 'firebase-heartbeat-database, firebase-installations-database',
    purpose: 'Internal Firebase SDK records needed for the sign-in and database services to work.',
    provider: 'Google Firebase',
    duration: 'Persistent until cleared',
    type: 'IndexedDB',
    category: 'necessary',
  },
  {
    id: 'project-context',
    name: 'projectChallengeContext',
    purpose: 'Carries the challenge you chose into the project form while you are signed in.',
    provider: 'GenLink (first party)',
    duration: 'Current browser tab session',
    type: 'Session storage',
    category: 'necessary',
  },
  {
    id: 'theme',
    name: 'theme',
    purpose: 'Remembers light, dark or system appearance.',
    provider: 'GenLink (first party)',
    duration: 'Until you clear it',
    type: 'Local storage',
    category: 'preferences',
  },
  {
    id: 'language',
    name: 'i18n.languagePreference',
    purpose: 'Remembers the language you selected.',
    provider: 'GenLink (first party)',
    duration: 'Until you clear it',
    type: 'Local storage',
    category: 'preferences',
  },
  {
    id: 'country',
    name: 'i18n.detectedCountryCode',
    purpose: 'Caches the country we inferred, to choose a default language without repeating the lookup.',
    provider: 'GenLink (first party)',
    duration: 'Until you clear it',
    type: 'Local storage',
    category: 'preferences',
  },
  {
    id: 'hero',
    name: 'heroBackgroundRotation',
    purpose: 'Remembers which decorative home-page background is showing and when it last changed.',
    provider: 'GenLink (first party)',
    duration: 'Until you clear it',
    type: 'Local storage',
    category: 'preferences',
  },
  {
    id: 'ga',
    name: '_ga, _ga_<measurement ID>',
    purpose: 'Firebase / Google Analytics: counts visits and measures how pages are used.',
    provider: 'Google (Firebase Analytics)',
    duration: 'Up to 2 years',
    type: 'Cookie',
    category: 'analytics',
  },
];

export const itemsByCategory = (category: ConsentCategory) =>
  COOKIE_ITEMS.filter((item) => item.category === category);
