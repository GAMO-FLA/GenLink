import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, MapPin, Twitter } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { SHOW_LIVE_DATA } from '@/config/features';
import { openCookieSettings } from '@/components/cookies/consent';
import { getCountryDisplayName, getCountryFlag } from '@/lib/i18n/config';
import { MonoLabel } from './site/primitives';
import { SiteLanguageMenu, SiteLogo, SiteThemeToggle } from './site/controls';

const DATA_PAGES = ['/challenges', '/projects', '/community'];

const legalLinkClass = 'site-mono inline-flex min-h-10 items-center rounded-sm text-[11px] text-site-body transition-colors duration-150 hover:text-site-ink';

export const Footer = () => {
  const { t, countryCode } = useI18n();
  const countryName = getCountryDisplayName(countryCode);
  const countryFlag = getCountryFlag(countryCode);

  // Only pages that exist are listed; data pages wait for SHOW_LIVE_DATA.
  const columns = [
    {
      title: t('common.footer.platform', 'Platform'),
      links: [
        { label: t('common.nav.challenges', 'Challenges'), href: '/challenges' },
        { label: t('common.nav.projects', 'Projects'), href: '/projects' },
        { label: t('common.nav.community', 'Community'), href: '/community' },
      ],
    },
    {
      title: t('common.footer.company', 'Company'),
      links: [
        { label: t('common.nav.organizers', 'Organizers'), href: '/organizers' },
        { label: t('common.footer.adminPortal', 'Admin portal'), href: '/admin/login' },
      ],
    },
    {
      title: t('common.footer.resources', 'Resources'),
      links: [
        { label: t('common.nav.help', 'Help Center'), href: '/help' },
        { label: t('common.site.footer.getStarted', 'Sign up'), href: '/signup' },
        { label: t('common.site.nav.logIn', 'Log in'), href: '/signin' },
      ],
    },
  ]
    .map((column) => ({ ...column, links: column.links.filter((link) => SHOW_LIVE_DATA || !DATA_PAGES.includes(link.href)) }))
    .filter((column) => column.links.length > 0);

  // Only links with a real destination are shown. Fill in href to make an icon appear.
  const socialLinks = [
    { icon: Github, href: '', label: 'GitHub' },
    { icon: Twitter, href: '', label: 'Twitter' },
    { icon: Linkedin, href: '', label: 'LinkedIn' },
    { icon: Mail, href: '', label: 'Email' },
  ].filter((social) => social.href);

  return (
    <footer className="overflow-hidden bg-site-canvas pt-24 text-site-ink md:pt-32">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SiteLogo />
            <p className="mt-5 max-w-sm text-[15px] leading-6 text-site-body text-pretty">
              {t('common.site.footer.blurb', 'Challenges and hackathons where participants solve real problems for real organizations.')}
            </p>
            <div className="-ml-3 mt-5 flex flex-wrap items-center gap-1">
              <SiteLanguageMenu />
              <SiteThemeToggle />
              {countryName && (
                <span className="inline-flex items-center gap-2 px-3 text-sm text-site-body">
                  <MapPin className="size-4" aria-hidden="true" />
                  {countryFlag && <span aria-hidden="true">{countryFlag}</span>}
                  {countryName}
                </span>
              )}
            </div>
          </div>

          <nav aria-label={t('common.site.footer.navLabel', 'Footer')} className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {columns.map((column) => (
              <div key={column.title}>
                <MonoLabel as="h2" className="text-[11px]">
                  {column.title}
                </MonoLabel>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link to={link.href} className="inline-flex min-h-10 items-center rounded-sm text-[15px] text-site-ink underline-offset-4 hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {socialLinks.length > 0 && (
          <div className="mt-16 flex items-center gap-2">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="flex size-10 items-center justify-center rounded-full bg-site-ink text-site-canvas transition-opacity duration-150 hover:opacity-80"
              >
                <social.icon className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-col gap-2 border-t border-site-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="site-mono text-[11px] text-site-body">
            © {new Date().getFullYear()} {t('common.appName', 'GenLink')}
          </p>
          <div className="flex flex-wrap items-center gap-x-6">
            <Link to="/privacy" className={legalLinkClass}>
              {t('common.footer.privacy', 'Privacy Policy')}
            </Link>
            <Link to="/terms" className={legalLinkClass}>
              {t('common.footer.terms', 'Terms of Service')}
            </Link>
            <Link to="/cookies" className={legalLinkClass}>
              {t('common.footer.cookies', 'Cookie Policy')}
            </Link>
            <button type="button" onClick={openCookieSettings} className={legalLinkClass}>
              {t('common.footer.cookieSettings', 'Cookie settings')}
            </button>
          </div>
        </div>
      </div>

      {/* Decorative wordmark, cropped by the bottom edge. */}
      <div className="site-wordmark mt-16 select-none md:mt-24" aria-hidden="true">
        Genlink
      </div>
    </footer>
  );
};

export default Footer;
