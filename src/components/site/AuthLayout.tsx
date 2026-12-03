import * as React from 'react';
import { Trophy, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { MonoLabel, StatusTag, useSiteScope } from './primitives';
import { SiteLanguageMenu, SiteLogo, SiteThemeToggle } from './controls';
import { BuilderScene } from './SectorArt';

interface AuthLayoutProps {
  /** Large heading. End it with a full stop, e.g. "Welcome back." */
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Mono label above the title, e.g. "Step 2 of 7". */
  eyebrow?: React.ReactNode;
  children: React.ReactNode;
  /** Links under the form, e.g. "No account yet? Sign up". */
  footer?: React.ReactNode;
  /** Replaces the default card in the right-hand panel. */
  showcase?: React.ReactNode;
  /** Wider column for long forms (sign-up, onboarding). */
  wide?: boolean;
}

/** Illustrative card shown in the right-hand panel. Generic content, no real names or numbers. */
export function AuthShowcase() {
  const { t } = useI18n();
  return (
    <div className="w-full max-w-[432px] overflow-hidden rounded-card bg-site-card shadow-site-lg">
      <div className="site-gradient-ocean site-grain p-4 pb-0">
        <div className="relative -mx-4 -mt-4 mb-4 h-[170px]">
          <BuilderScene />
        </div>
        <div className="rounded-t-[18px] bg-site-card p-5">
          <div className="flex items-center justify-between gap-3">
            <StatusTag tone="success">{t('common.site.auth.showcaseOpen', 'Open')}</StatusTag>
            <MonoLabel>{t('common.site.auth.showcaseKind', 'Challenge')}</MonoLabel>
          </div>
          <p className="mt-4 text-lg font-semibold leading-snug tracking-[-0.02em] text-site-ink">
            {t('common.site.auth.showcaseTitle', 'Build something people need')}
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2.5 rounded-field border border-site-hairline px-3 py-2.5 text-sm text-site-body">
              <Users className="size-4 shrink-0 text-site-ink" aria-hidden="true" />
              {t('common.site.auth.showcaseTeam', 'Form a team or go solo')}
            </div>
            <div className="flex items-center gap-2.5 rounded-field border border-site-hairline px-3 py-2.5 text-sm text-site-body">
              <Trophy className="size-4 shrink-0 text-site-ink" aria-hidden="true" />
              {t('common.site.auth.showcasePrize', 'Submit, get judged, get rewarded')}
            </div>
          </div>
        </div>
      </div>
      <div className="p-6">
        <MonoLabel>{t('common.site.auth.showcaseEyebrow', 'How it works')}</MonoLabel>
        <p className="site-h4 mt-3">{t('common.site.auth.showcaseHeadline', 'Real challenges from real organizations.')}</p>
      </div>
    </div>
  );
}

/** Shared layout for sign-in, sign-up, verification and onboarding screens. */
export function AuthLayout({ title, subtitle, eyebrow, children, footer, showcase, wide = false }: AuthLayoutProps) {
  const { t } = useI18n();
  useSiteScope();
  return (
    <div className="site min-h-screen lg:grid lg:grid-cols-2">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-site-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-site-canvas"
      >
        {t('common.site.nav.skip', 'Skip to content')}
      </a>

      <div className="flex min-h-screen flex-col px-4 py-8 sm:px-6 lg:py-10">
        <header className="flex justify-center">
          <SiteLogo />
        </header>

        <main id="main" tabIndex={-1} className={cn('mx-auto flex w-full flex-1 flex-col justify-center py-10 outline-none', wide ? 'max-w-[520px]' : 'max-w-[400px]')}>
          <div className="text-center">
            {eyebrow && <MonoLabel as="p" className="mb-4">{eyebrow}</MonoLabel>}
            <h1 className="site-h1 !text-[clamp(2.25rem,1.6rem+2.4vw,2.875rem)]">{title}</h1>
            {subtitle && <p className="mx-auto mt-4 max-w-[36ch] text-site-body text-pretty">{subtitle}</p>}
          </div>
          <div className="mt-10">{children}</div>
          {footer && <div className="mt-8 text-center text-[15px] text-site-ink">{footer}</div>}
        </main>

        <footer className="flex items-center justify-center gap-1">
          <SiteLanguageMenu align="start" />
          <SiteThemeToggle />
        </footer>
      </div>

      <aside className="hidden p-6 pl-0 lg:block" aria-hidden="true">
        <div className="sticky top-6 flex h-[calc(100vh-3rem)] items-center justify-center rounded-panel bg-site-sunken p-10">
          {showcase ?? <AuthShowcase />}
        </div>
      </aside>
    </div>
  );
}
