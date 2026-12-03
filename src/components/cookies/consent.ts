import { useCallback, useSyncExternalStore } from 'react';

/**
 * Minimal cookie / local-storage consent store (no dependencies).
 * Bump CONSENT_VERSION whenever the policy or the set of storage items changes
 * in a way that needs a fresh choice from visitors.
 */
export const CONSENT_VERSION = 1;
export const CONSENT_STORAGE_KEY = 'genlink_cookie_consent';

const CHANGE_EVENT = 'genlink:cookie-consent-change';
export const OPEN_COOKIE_SETTINGS_EVENT = 'genlink:open-cookie-settings';

export type ConsentCategory = 'necessary' | 'preferences' | 'analytics';

export interface ConsentChoices {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
}

export interface StoredConsent {
  version: number;
  timestamp: string;
  choices: ConsentChoices;
}

/** Keys written for the "preferences" category (cleared when the visitor opts out). */
export const PREFERENCE_STORAGE_KEYS = [
  'theme',
  'i18n.languagePreference',
  'i18n.detectedCountryCode',
  'heroBackgroundRotation',
] as const;

const isBrowser = typeof window !== 'undefined';

/** True when the browser sends the Global Privacy Control signal. */
export const isGlobalPrivacyControlEnabled = (): boolean =>
  isBrowser &&
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

const parse = (raw: string | null): StoredConsent | null => {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<StoredConsent>;
    if (
      data &&
      data.version === CONSENT_VERSION &&
      typeof data.timestamp === 'string' &&
      data.choices &&
      typeof data.choices === 'object'
    ) {
      return {
        version: data.version,
        timestamp: data.timestamp,
        choices: {
          necessary: true,
          preferences: data.choices.preferences === true,
          analytics: data.choices.analytics === true,
        },
      };
    }
  } catch {
    // Corrupt value: treat as no decision.
  }
  return null;
};

// Cached snapshot so useSyncExternalStore gets a stable reference.
let cachedRaw: string | null | undefined;
let cachedValue: StoredConsent | null = null;

/** Returns the stored consent for the current version, or null if none/invalid/outdated. */
export const getConsent = (): StoredConsent | null => {
  if (!isBrowser) return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return cachedValue;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parse(raw);
  }
  return cachedValue;
};

const clearPreferenceKeys = () => {
  try {
    PREFERENCE_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage errors.
  }
};

/** Persists the visitor's choice. Only call after an explicit user action. */
export const saveConsent = (
  choices: Partial<Omit<ConsentChoices, 'necessary'>>
): StoredConsent => {
  const value: StoredConsent = {
    version: CONSENT_VERSION,
    timestamp: new Date().toISOString(),
    choices: {
      necessary: true,
      preferences: choices.preferences === true,
      analytics: choices.analytics === true,
    },
  };
  if (isBrowser) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
    } catch {
      cachedValue = value;
    }
    if (!value.choices.preferences) clearPreferenceKeys();
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }
  return value;
};

/** True only if the visitor has actively opted in. 'necessary' is always true. */
export const hasConsent = (category: ConsentCategory): boolean => {
  if (category === 'necessary') return true;
  return getConsent()?.choices[category] === true;
};

const subscribe = (callback: () => void) => {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};

export const useCookieConsent = () => {
  const consent = useSyncExternalStore(subscribe, getConsent, () => null);

  const has = useCallback(
    (category: ConsentCategory) => category === 'necessary' || consent?.choices[category] === true,
    [consent]
  );

  return {
    consent,
    hasDecided: consent !== null,
    hasConsent: has,
    save: saveConsent,
    acceptAll: () => saveConsent({ preferences: true, analytics: true }),
    rejectNonEssential: () => saveConsent({ preferences: false, analytics: false }),
  };
};

/** Reopens the cookie preferences dialog (for footer / policy-page links). */
export const openCookieSettings = (): void => {
  if (isBrowser) window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
};

/**
 * Starts / stops Firebase (Google) Analytics according to consent.
 * firebase/analytics is imported lazily, so nothing is loaded without opt-in
 * (once src/lib/firebase.ts stops calling getAnalytics() unconditionally).
 */
export const syncAnalyticsWithConsent = async (): Promise<void> => {
  if (!isBrowser) return;
  const measurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined;
  if (measurementId) {
    // Official Google Analytics opt-out switch; harmless if gtag never loaded.
    (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] =
      !hasConsent('analytics');
  }
  if (!hasConsent('analytics')) return;
  try {
    const [{ getApp }, analytics] = await Promise.all([
      import('firebase/app'),
      import('firebase/analytics'),
    ]);
    if (await analytics.isSupported()) {
      analytics.setAnalyticsCollectionEnabled(analytics.getAnalytics(getApp()), true);
    }
  } catch {
    // Firebase not initialised or analytics unsupported: nothing to do.
  }
};
