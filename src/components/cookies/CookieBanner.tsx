import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import { CookiePreferences } from './CookiePreferences';
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  syncAnalyticsWithConsent,
  useCookieConsent,
} from './consent';

// Below dialogs (z-50) and toasts, above page content. The fixed Header sits at the top and never overlaps.
const BANNER_DELAY_MS = 600;

export const CookieBanner = () => {
  const { t } = useI18n();
  const { consent, hasDecided, acceptAll, rejectNonEssential } = useCookieConsent();
  const [ready, setReady] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Show after first paint, never block initial render.
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), BANNER_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);

  const openPrefs = useCallback(() => {
    const active = document.activeElement;
    returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
    setPrefsOpen(true);
  }, []);

  // Footer / policy-page links reopen the preferences dialog through this event.
  useEffect(() => {
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openPrefs);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openPrefs);
  }, [openPrefs]);

  // Start or stop analytics strictly according to the saved choice.
  useEffect(() => {
    void syncAnalyticsWithConsent();
  }, [consent]);

  const handlePrefsOpenChange = (open: boolean) => {
    setPrefsOpen(open);
    if (!open) {
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      if (target && document.contains(target)) {
        window.setTimeout(() => target.focus(), 0);
      }
    }
  };

  const showBanner = ready && !hasDecided;

  return (
    <>
      {showBanner && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-desc"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card p-4 shadow-lg rounded-t-xl animate-in fade-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[calc(100%-2rem)] sm:max-w-[420px] sm:rounded-xl sm:border"
        >
          <div className="flex items-start gap-3">
            <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="cookie-banner-title" className="text-sm font-semibold text-foreground">
                {t('common.cookies.bannerTitle', 'Your privacy choices')}
              </h2>
              <p id="cookie-banner-desc" className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t(
                  'common.cookies.bannerText',
                  'We always use the storage needed to sign you in and keep the site working. With your permission we also remember your preferences and measure how the site is used. Nothing optional is used unless you accept.'
                )}{' '}
                <Link
                  to="/cookies"
                  className="rounded underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('common.cookies.policyLink', 'Cookie Policy')}
                </Link>
                {' · '}
                <Link
                  to="/privacy"
                  className="rounded underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('common.cookies.privacyLink', 'Privacy Policy')}
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal py-2" onClick={acceptAll}>
              {t('common.cookies.acceptAll', 'Accept all')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-auto min-h-9 whitespace-normal py-2"
              onClick={rejectNonEssential}
            >
              {t('common.cookies.rejectNonEssential', 'Reject non-essential')}
            </Button>
            <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal py-2" onClick={openPrefs}>
              {t('common.cookies.customize', 'Customize')}
            </Button>
          </div>
        </div>
      )}

      <CookiePreferences open={prefsOpen} onOpenChange={handlePrefsOpenChange} />
    </>
  );
};

export default CookieBanner;
