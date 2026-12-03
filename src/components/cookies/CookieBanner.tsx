import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PillButton } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';
import { CookiePreferences } from './CookiePreferences';
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  syncAnalyticsWithConsent,
  useCookieConsent,
} from './consent';

// The card sits below dialogs (z-50) and above page content. The fixed Header is at the top and never overlaps.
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
        // `site` on the root: the banner is mounted outside any page shell, so it carries the theme itself.
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-desc"
          className="site fixed inset-x-4 bottom-4 z-40 rounded-card border border-site-hairline bg-site-card p-4 text-site-ink shadow-site-lg animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none sm:inset-x-auto sm:left-4 sm:w-[380px] sm:p-6"
        >
          <h2 id="cookie-banner-title" className="text-[15px] font-semibold leading-5 text-site-ink">
            {t('common.cookies.bannerTitle', 'Your privacy choices')}
          </h2>
          <p id="cookie-banner-desc" className="mt-1.5 text-sm leading-5 text-site-body text-pretty">
            {t(
              'common.site.cookies.bannerText',
              'We store what is needed to sign you in. With your permission we also remember your preferences and measure how the site is used.'
            )}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm leading-5">
            <Link to="/cookies" className="site-link">
              {t('common.cookies.policyLink', 'Cookie Policy')}
            </Link>
            <Link to="/privacy" className="site-link">
              {t('common.cookies.privacyLink', 'Privacy Policy')}
            </Link>
          </p>

          {/* Accept and reject are the same size and sit side by side: neither is the easier choice. */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4">
            <PillButton
              variant="outline"
              className="h-auto min-h-10 w-full whitespace-normal px-3 py-2 text-center text-sm leading-4"
              onClick={rejectNonEssential}
            >
              {t('common.site.cookies.reject', 'Reject optional')}
            </PillButton>
            <PillButton
              variant="primary"
              className="h-auto min-h-10 w-full whitespace-normal px-3 py-2 text-center text-sm leading-4"
              onClick={acceptAll}
            >
              {t('common.cookies.acceptAll', 'Accept all')}
            </PillButton>
          </div>
          <button
            type="button"
            onClick={openPrefs}
            className="site-link -mb-2 mt-1 inline-flex min-h-10 items-center rounded-field text-sm font-medium"
          >
            {t('common.cookies.customize', 'Customize')}
          </button>
        </div>
      )}

      <CookiePreferences open={prefsOpen} onOpenChange={handlePrefsOpenChange} />
    </>
  );
};

export default CookieBanner;
