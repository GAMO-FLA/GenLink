import React from 'react';
import { Link } from 'react-router-dom';
import { PillButton } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';
import { openCookieSettings } from '@/components/cookies/consent';
import { COOKIE_ITEMS } from '@/components/cookies/inventory';
import { LegalLayout, legalBodyClass, type LegalSection } from '@/components/legal/LegalLayout';

const lastUpdated = 'December 2, 2026';

const categoryLabel = (category: string, t: (k: string, f?: string) => string) => {
  if (category === 'necessary') return t('common.cookies.necessaryTitle', 'Strictly necessary');
  if (category === 'preferences') return t('common.cookies.preferencesTitle', 'Preferences');
  return t('common.cookies.analyticsTitle', 'Analytics');
};

const CookiePolicy = () => {
  const { t } = useI18n();

  const thirdParties = [
    {
      name: t('common.cookies.tp.fontsName', 'Google Fonts'),
      text: t(
        'common.cookies.tp.fontsText',
        'Some pages load fonts from Google Fonts (fonts.googleapis.com and fonts.gstatic.com). When your browser requests them, Google receives your IP address and standard browser details. This happens when the page loads, before any choice you make here.'
      ),
    },
    {
      name: t('common.cookies.tp.firebaseName', 'Firebase and Google Cloud'),
      text: t(
        'common.cookies.tp.firebaseText',
        'We use Firebase (Google) for login, our database, file storage and server functions. These services receive technical data such as your IP address when the app communicates with them, and the login session is stored on your device as described above.'
      ),
    },
    {
      name: t('common.cookies.tp.analyticsName', 'Google Analytics (via Firebase)'),
      text: t(
        'common.cookies.tp.analyticsText',
        'If you accept Analytics, Google Analytics sets cookies and receives usage data (pages viewed, device and approximate location) so we can understand how GenLink is used. If you decline, we do not start it.'
      ),
    },
    {
      name: t('common.cookies.tp.geoName', 'IP-based country lookup'),
      text: t(
        'common.cookies.tp.geoText',
        'To choose a sensible default language, the app may ask a public geolocation service (ipwho.is, or ipapi.co as a fallback) which country your IP address is in. Those services receive your IP address. You can avoid this by choosing a language yourself.'
      ),
    },
    {
      name: t('common.cookies.tp.youtubeName', 'YouTube'),
      text: t(
        'common.cookies.tp.youtubeText',
        'Project pages can show demo videos from YouTube, and some listings show YouTube thumbnails. Loading them sends your IP address to Google, and a YouTube player may set its own cookies. See Google\'s policies for details.'
      ),
    },
  ];

  const columns = [
    ['colName', 'Name'],
    ['colPurpose', 'Purpose'],
    ['colProvider', 'Provider'],
    ['colDuration', 'Duration'],
    ['colType', 'Type'],
    ['colCategory', 'Category'],
  ];

  const sections: LegalSection[] = [
    {
      id: 'what-cookies-are',
      title: t('common.cookies.s1.title', '1. What cookies and similar technologies are'),
      content: (
        <p className={legalBodyClass}>
          {t(
            'common.cookies.s1.body',
            'Cookies are small text files a website places on your device. Similar technologies, such as local storage, session storage and IndexedDB, do the same job inside your browser. They let a site remember who you are logged in as, or how you like it to look. In this policy we use "cookies" to mean all of these.'
          )}
        </p>
      ),
    },
    {
      id: 'how-we-use-them',
      title: t('common.cookies.s2.title', '2. How we use them'),
      content: (
        <>
          <p className={legalBodyClass}>
            {t(
              'common.cookies.s2.body',
              'Strictly necessary items are always used because the service cannot work without them. Everything else is optional and only used if you agree. We do not use advertising or marketing cookies.'
            )}
          </p>
          {/* Phones: one card per item, so nothing is cut off or needs sideways scrolling. */}
          <ul className="mt-6 space-y-3 md:hidden" aria-label={t('common.cookies.tableCaption', 'Cookies and similar storage used by GenLink')}>
            {COOKIE_ITEMS.map((item) => (
              <li key={item.id} className="rounded-field border border-site-hairline bg-site-card p-4 text-sm leading-5 text-site-body">
                <p className="break-words font-mono text-xs leading-5 text-site-ink">{item.name}</p>
                <p className="mt-2">{t(`common.cookies.items.${item.id}.purpose`, item.purpose)}</p>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-site-hairline pt-3">
                  {(
                    [
                      ['colProvider', 'Provider', item.provider],
                      ['colDuration', 'Duration', item.duration],
                      ['colType', 'Type', item.type],
                      ['colCategory', 'Category', categoryLabel(item.category, t)],
                    ] as const
                  ).map(([key, label, value]) => (
                    <div key={key} className="min-w-0">
                      <dt className="site-mono text-[11px] text-site-body">{t(`common.cookies.${key}`, label)}</dt>
                      <dd className="mt-0.5 break-words text-site-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          {/* Wider screens: the full table, which scrolls inside this box if it must; the page itself never does. */}
          <div
            role="region"
            aria-label={t('common.cookies.tableCaption', 'Cookies and similar storage used by GenLink')}
            tabIndex={0}
            className="mt-6 hidden overflow-x-auto rounded-field border border-site-hairline bg-site-card md:block"
          >
            <table className="w-full min-w-[720px] border-collapse text-left text-sm leading-5">
              <caption className="sr-only">
                {t('common.cookies.tableCaption', 'Cookies and similar storage used by GenLink')}
              </caption>
              <thead>
                <tr className="border-b border-site-hairline bg-site-sunken">
                  {columns.map(([key, label]) => (
                    <th key={key} scope="col" className="site-mono whitespace-nowrap px-4 py-3 text-[11px] font-medium text-site-body">
                      {t(`common.cookies.${key}`, label)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-site-hairline text-site-body">
                {COOKIE_ITEMS.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="w-[168px] break-all px-4 py-3 font-mono text-xs leading-5 text-site-ink">{item.name}</td>
                    <td className="px-4 py-3">{t(`common.cookies.items.${item.id}.purpose`, item.purpose)}</td>
                    <td className="px-4 py-3">{item.provider}</td>
                    <td className="px-4 py-3 tabular-nums">{item.duration}</td>
                    <td className="px-4 py-3">{item.type}</td>
                    <td className="px-4 py-3">{categoryLabel(item.category, t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: 'third-party-services',
      title: t('common.cookies.s3.title', '3. Third-party services'),
      content: (
        <>
          <p className={legalBodyClass}>
            {t(
              'common.cookies.s3.body',
              'Some features load content from other companies. Their servers can see your IP address and browser details whenever they are contacted, and they handle that data under their own policies.'
            )}
          </p>
          <ul className="mt-6 max-w-[65ch] divide-y divide-site-hairline border-t border-site-hairline">
            {thirdParties.map((tp) => (
              <li key={tp.name} className="py-4">
                <h3 className="font-medium text-site-ink">{tp.name}</h3>
                <p className="mt-1 text-[15px] leading-6 text-site-body text-pretty">{tp.text}</p>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      id: 'managing-your-choices',
      title: t('common.cookies.s4.title', '4. Managing your choices'),
      content: (
        <>
          <p className={legalBodyClass}>
            {t(
              'common.cookies.s4.body',
              'You can change or withdraw your choice at any time; withdrawing is as easy as giving it. If your browser sends a Global Privacy Control signal, optional categories stay off until you turn them on yourself. You can also delete or block cookies and site data in your browser settings, but parts of GenLink, such as staying logged in, may stop working.'
            )}
          </p>
          <PillButton variant="outline" className="mt-6" onClick={openCookieSettings}>
            {t('common.cookies.openSettings', 'Open cookie settings')}
          </PillButton>
        </>
      ),
    },
    {
      id: 'changes-to-this-policy',
      title: t('common.cookies.s5.title', '5. Changes to this policy'),
      content: (
        <p className={legalBodyClass}>
          {t(
            'common.cookies.s5.body',
            'If we add or change what we store, we will update this page and its date, and we will ask for your choice again when the change affects optional categories.'
          )}
        </p>
      ),
    },
  ];

  const dateLine = `${t('common.cookies.lastUpdated', 'Last updated')}: ${lastUpdated}`;

  return (
    <LegalLayout
      label={t('common.cookies.badge', 'Cookie Policy')}
      title={t('common.cookies.pageTitle', 'How GenLink uses cookies')}
      intro={t(
        'common.cookies.pageIntro',
        'This page lists exactly what GenLink stores on your device or loads from other providers, why, and how you can control it.'
      )}
      dateLine={dateLine}
      sections={sections}
      closing={{
        id: 'contact',
        title: t('common.cookies.s6.title', '6. Contact'),
        body: (
          <>
            {t(
              'common.cookies.s6.body',
              'Questions about cookies or how we handle your data? Reach us through the Help Center. For more on personal data, read our'
            )}{' '}
            <Link to="/privacy" className="site-link">
              {t('common.cookies.privacyLink', 'Privacy Policy')}
            </Link>
            .
          </>
        ),
        actionLabel: t('common.cookies.contactSupport', 'Contact support'),
        note: dateLine,
      }}
    />
  );
};

export default CookiePolicy;
