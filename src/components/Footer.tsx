import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Github, Twitter, Linkedin, Mail, 
  ArrowUpRight, MapPin
} from 'lucide-react';
import Logo from './Logo';
import ThemeSwitcher from './ThemeSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import { useI18n } from '@/contexts/I18nContext';
import { SHOW_LIVE_DATA } from '@/config/features';
import { openCookieSettings } from '@/components/cookies/consent';
import { getCountryDisplayName, getCountryFlag } from '@/lib/i18n/config';

export const Footer = () => {
  const { t, countryCode } = useI18n();
  const countryName = getCountryDisplayName(countryCode);
  const countryFlag = getCountryFlag(countryCode);

  const links = {
    platform: [
      { label: t('common.footer.features', 'Features'), href: '/features' },
      { label: t('common.nav.challenges', 'Challenges'), href: '/challenges' },
      { label: t('common.nav.projects', 'Projects'), href: '/projects' },
      { label: t('common.footer.enterprise', 'Enterprise'), href: '/enterprise' },
      { label: t('common.footer.successStories', 'Success Stories'), href: '/stories' },
    ],
    company: [
      { label: t('common.footer.aboutUs', 'About Us'), href: '/about' },
      { label: t('common.nav.organizers', 'Organizers'), href: '/organizers' },
      { label: t('common.admin.partners', 'Partners'), href: '/partners' },
      { label: t('common.footer.contact', 'Contact'), href: '/contact' },
      { label: t('common.footer.adminPortal', 'Admin Portal'), href: '/admin/login' },
    ],
    resources: [
      { label: t('common.footer.documentation', 'Documentation'), href: '/docs' },
      { label: t('common.nav.help', 'Help Center'), href: '/help' },
      { label: t('common.nav.community', 'Community'), href: '/community' },
      { label: t('common.footer.blog', 'Blog'), href: '/blog' },
    ],
  };

  const existingPages = new Set(['/challenges', '/projects', '/community', '/organizers', '/admin/login', '/help', '/privacy', '/terms']);

  const sectionTitles: Record<string, string> = {
    platform: t('common.footer.platform', 'Platform'),
    company: t('common.footer.company', 'Company'),
    resources: t('common.footer.resources', 'Resources'),
  };

  // Only links with a real destination are shown. Fill in href to make an icon appear.
  const socialLinks = [
    { icon: Github, href: '', label: 'GitHub' },
    { icon: Twitter, href: '', label: 'Twitter' },
    { icon: Linkedin, href: '', label: 'LinkedIn' },
    { icon: Mail, href: '', label: 'Email' },
  ].filter((social) => social.href);

  // Hide links to pages that don't exist yet, and sections left empty by that.
  const visibleLinks = Object.entries(links)
    .map(([section, items]) => [section, items.filter((item) => existingPages.has(item.href) && (SHOW_LIVE_DATA || !['/challenges', '/projects', '/community'].includes(item.href)))] as const)
    .filter(([, items]) => items.length > 0);

  return (
    <footer className="relative bg-background border-t border-border overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/[0.03] to-transparent" />
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 right-1/3 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">

          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-6">
            <Logo class_name="transform hover:scale-105 transition-all duration-200" />

            <p className="text-muted-foreground text-[15px] leading-relaxed max-w-sm text-pretty">
              {t('common.footer.brandBlurb', "Empowering innovation through cutting-edge technology challenges. Join us in building tomorrow's solutions today.")}
            </p>

            {/* Social Icons */}
            {socialLinks.length > 0 && (
            <div className="flex items-center gap-2.5">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  aria-label={social.label}
                  className="p-2.5 rounded-xl bg-card/60 backdrop-blur-sm text-muted-foreground
                    hover:text-accent transition-all duration-200 hover:bg-accent/10
                    border border-border/40 hover:border-accent/30
                    hover:shadow-lg hover:shadow-accent/5"
                >
                  <social.icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
            )}

            {/* Location, Language & Theme — unified preferences strip */}
            <div className="inline-flex items-center rounded-xl bg-card/60 backdrop-blur-sm
              border border-border/50 shadow-sm overflow-hidden">
              {countryName && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-2 text-[13px] text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    {countryFlag && <span className="text-sm leading-none">{countryFlag}</span>}
                    <span>{countryName}</span>
                  </div>
                  <div className="w-px h-5 bg-border/50" />
                </>
              )}
              <LanguageSwitcher showLocation inline />
              <div className="w-px h-5 bg-border/50" />
              <ThemeSwitcher inline />
            </div>
          </div>

          {/* Links Columns */}
          {visibleLinks.map(([section, items]) => (
            <div key={section} className="lg:col-span-2 first:lg:col-start-7">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-5">
                {sectionTitles[section] ?? section}
              </h3>
              <ul className="space-y-3">
                {items.map((item) => {
                  const exists = existingPages.has(item.href);
                  return (
                    <li key={item.href}>
                      {exists ? (
                        <Link
                          to={item.href}
                          className="text-muted-foreground hover:text-foreground transition-colors duration-200
                            inline-flex items-center group text-[13px]"
                        >
                          {item.label}
                          <ArrowUpRight className="h-3 w-3 ml-1 opacity-0 -translate-y-0.5
                            group-hover:opacity-70 group-hover:translate-y-0 transition-all duration-200" />
                        </Link>
                      ) : (
                        <span className="text-muted-foreground/40 text-[13px] cursor-not-allowed select-none">
                          {item.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="mt-14 mb-6">
          <div className="h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-4 text-[13px] text-muted-foreground">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              to="/privacy"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {t('common.footer.privacy', 'Privacy Policy')}
            </Link>
            <Link
              to="/terms"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {t('common.footer.terms', 'Terms of Service')}
            </Link>
            <Link
              to="/cookies"
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {t('common.footer.cookies', 'Cookie Policy')}
            </Link>
            <button
              type="button"
              onClick={openCookieSettings}
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {t('common.footer.cookieSettings', 'Cookie settings')}
            </button>
            <span className="hidden sm:inline text-border">|</span>
            <span>
              © {new Date().getFullYear()} <span className="font-medium text-foreground">{t('common.appName', 'GenLink')}</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
