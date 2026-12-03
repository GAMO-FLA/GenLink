import React from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Settings2, Globe2, Clock3 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import { openCookieSettings } from '@/components/cookies/consent';
import { COOKIE_ITEMS } from '@/components/cookies/inventory';

const lastUpdated = 'December 2, 2026';

const categoryLabel = (category: string, t: (k: string, f?: string) => string) => {
  if (category === 'necessary') return t('common.cookies.necessaryTitle', 'Strictly necessary');
  if (category === 'preferences') return t('common.cookies.preferencesTitle', 'Preferences');
  return t('common.cookies.analyticsTitle', 'Analytics');
};

const articleClass = 'rounded-2xl border border-border dark:border-foreground/15 bg-card shadow-sm p-6 md:p-7';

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
        'We use Firebase (Google) for sign-in, our database, file storage and server functions. These services receive technical data such as your IP address when the app communicates with them, and the sign-in session is stored on your device as described above.'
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

  const sections = [
    {
      title: t('common.cookies.s1.title', '1. What cookies and similar technologies are'),
      body: t(
        'common.cookies.s1.body',
        'Cookies are small text files a website places on your device. Similar technologies, such as local storage, session storage and IndexedDB, do the same job inside your browser. They let a site remember who you are signed in as, or how you like it to look. In this policy we use "cookies" to mean all of these.'
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="relative pt-24 pb-14 overflow-hidden border-b border-border/50 bg-section-muted">
          <div className="absolute inset-0">
            <div className="absolute -top-20 right-1/4 w-80 h-80 rounded-full bg-accent/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 py-2 text-sm text-muted-foreground mb-5 backdrop-blur-sm">
                <Cookie className="h-4 w-4 text-accent dark:text-accent-400" />
                {t('common.cookies.badge', 'Cookie Policy')}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                {t('common.cookies.pageTitle', 'How GenLink Uses Cookies')}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">
                {t(
                  'common.cookies.pageIntro',
                  'This page lists exactly what GenLink stores on your device or loads from other providers, why, and how you can control it.'
                )}
              </p>
              <p className="text-sm text-muted-foreground mt-4">
                {t('common.cookies.lastUpdated', 'Last updated')}: {lastUpdated}
              </p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10 space-y-4">
          <div className="max-w-4xl space-y-4">
            {sections.map((s) => (
              <article key={s.title} className={articleClass}>
                <h2 className="text-lg md:text-xl font-semibold mb-3">{s.title}</h2>
                <p className="text-muted-foreground leading-relaxed">{s.body}</p>
              </article>
            ))}

            <article className={articleClass}>
              <h2 className="text-lg md:text-xl font-semibold mb-3">
                {t('common.cookies.s2.title', '2. How we use them')}
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                {t(
                  'common.cookies.s2.body',
                  'Strictly necessary items are always used because the service cannot work without them. Everything else is optional and only used if you agree. We do not use advertising or marketing cookies.'
                )}
              </p>
              <div className="overflow-x-auto rounded-lg border border-border dark:border-foreground/15">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <caption className="sr-only">
                    {t('common.cookies.tableCaption', 'Cookies and similar storage used by GenLink')}
                  </caption>
                  <thead className="bg-muted/50 text-foreground">
                    <tr>
                      {[
                        ['colName', 'Name'],
                        ['colPurpose', 'Purpose'],
                        ['colProvider', 'Provider'],
                        ['colDuration', 'Duration'],
                        ['colType', 'Type'],
                        ['colCategory', 'Category'],
                      ].map(([key, label]) => (
                        <th key={key} scope="col" className="px-3 py-2 font-semibold">
                          {t(`common.cookies.${key}`, label)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-muted-foreground">
                    {COOKIE_ITEMS.map((item) => (
                      <tr key={item.id} className="align-top">
                        <td className="px-3 py-2 font-mono text-xs text-foreground break-all">{item.name}</td>
                        <td className="px-3 py-2">
                          {t(`common.cookies.items.${item.id}.purpose`, item.purpose)}
                        </td>
                        <td className="px-3 py-2">{item.provider}</td>
                        <td className="px-3 py-2">{item.duration}</td>
                        <td className="px-3 py-2">{item.type}</td>
                        <td className="px-3 py-2">{categoryLabel(item.category, t)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className={articleClass}>
              <div className="flex items-start gap-3 mb-3">
                <Globe2 className="h-5 w-5 text-accent dark:text-accent-400 mt-1" />
                <h2 className="text-lg md:text-xl font-semibold">
                  {t('common.cookies.s3.title', '3. Third-party services')}
                </h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-4">
                {t(
                  'common.cookies.s3.body',
                  'Some features load content from other companies. Their servers can see your IP address and browser details whenever they are contacted, and they handle that data under their own policies.'
                )}
              </p>
              <ul className="space-y-3">
                {thirdParties.map((tp) => (
                  <li key={tp.name} className="rounded-lg bg-muted/50 p-4">
                    <h3 className="font-medium text-foreground">{tp.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-1">{tp.text}</p>
                  </li>
                ))}
              </ul>
            </article>

            <article className={articleClass}>
              <div className="flex items-start gap-3 mb-3">
                <Settings2 className="h-5 w-5 text-accent dark:text-accent-400 mt-1" />
                <h2 className="text-lg md:text-xl font-semibold">
                  {t('common.cookies.s4.title', '4. Managing your choices')}
                </h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {t(
                  'common.cookies.s4.body',
                  'You can change or withdraw your choice at any time; withdrawing is as easy as giving it. If your browser sends a Global Privacy Control signal, optional categories stay off until you turn them on yourself. You can also delete or block cookies and site data in your browser settings, but parts of GenLink, such as staying signed in, may stop working.'
                )}
              </p>
              <Button variant="outline" className="mt-5" onClick={openCookieSettings}>
                {t('common.cookies.openSettings', 'Open cookie settings')}
              </Button>
            </article>

            <article className={articleClass}>
              <h2 className="text-lg md:text-xl font-semibold mb-3">
                {t('common.cookies.s5.title', '5. Changes to this policy')}
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {t(
                  'common.cookies.s5.body',
                  'If we add or change what we store, we will update this page and its date, and we will ask for your choice again when the change affects optional categories.'
                )}
              </p>
            </article>
          </div>
        </section>

        <section className="bg-section-muted border-t border-border">
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl rounded-2xl border border-border dark:border-foreground/15 bg-card shadow-sm p-6 md:p-7">
              <h2 className="font-semibold text-lg">{t('common.cookies.s6.title', '6. Contact')}</h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                {t(
                  'common.cookies.s6.body',
                  'Questions about cookies or how we handle your data? Reach us through the Help Center. For more on personal data, read our'
                )}{' '}
                <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">
                  {t('common.cookies.privacyLink', 'Privacy Policy')}
                </Link>
                .
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-5">
                <Link
                  to="/help"
                  className="inline-flex items-center rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors"
                >
                  {t('common.cookies.contactSupport', 'Contact Support')}
                </Link>
                <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock3 className="h-4 w-4" />
                  {t('common.cookies.lastUpdated', 'Last updated')}: {lastUpdated}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CookiePolicy;
