import * as React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Trophy, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { MonoLabel, useSiteScope } from './primitives';
import { SiteLanguageMenu, SiteLogo, SiteThemeToggle } from './controls';
import { SceneCluster, SceneTile, type SceneKey } from './SceneArt';
import { BuilderScene, PodiumScene, TeamScene } from './SectorArt';

export type AuthPanelGradient = 'sunrise' | 'meadow' | 'ocean' | 'blossom' | 'dusk';

// Written out in full so Tailwind keeps these classes in the stylesheet.
const GRADIENT_CLASS: Record<AuthPanelGradient, string> = {
  sunrise: 'site-gradient-sunrise',
  meadow: 'site-gradient-meadow',
  ocean: 'site-gradient-ocean',
  blossom: 'site-gradient-blossom',
  dusk: 'site-gradient-dusk',
};

export interface AuthPanelProps {
  gradient?: AuthPanelGradient;
  /** Art in the upper part of the panel, e.g. a SceneCluster or a WideScene. */
  art: React.ReactNode;
  eyebrow: React.ReactNode;
  headline?: React.ReactNode;
  /** Up to three short lines with an icon, listed under the headline. */
  points?: { icon: LucideIcon; text: React.ReactNode }[];
  /** Replaces the headline and points, e.g. a live preview. */
  children?: React.ReactNode;
}

/**
 * The right-hand panel of the auth screens: a site gradient holding brand art, with a white card at the foot.
 * The gradient sits on its own layer so the dark-mode dim never touches the card or its text.
 */
export function AuthPanel({ gradient = 'blossom', art, eyebrow, headline, points, children }: AuthPanelProps) {
  return (
    <div className="relative isolate flex h-full flex-col gap-8 overflow-hidden rounded-panel p-10 xl:p-12">
      <div className={cn('site-grain !absolute inset-0 -z-10', GRADIENT_CLASS[gradient])} />
      <div className="flex min-h-0 flex-1 items-center justify-center">{art}</div>
      <div className="mx-auto w-full max-w-[460px] rounded-card bg-site-card p-7 shadow-site-lg">
        <MonoLabel as="p">{eyebrow}</MonoLabel>
        {children ?? (
          <>
            <p className="site-h4 mt-3 text-balance">{headline}</p>
            {points && points.length > 0 && (
              <ul className="mt-5 space-y-2">
                {points.map(({ icon: Icon, text }, i) => (
                  <li key={i} className="flex items-center gap-2.5 rounded-field border border-site-hairline px-3 py-2.5 text-sm text-site-body">
                    <Icon className="size-4 shrink-0 text-site-ink" />
                    {text}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const WIDE_SCENES = { builder: BuilderScene, podium: PodiumScene, team: TeamScene } as const;

/**
 * One of the wide people scenes (builder, podium, team), on a site gradient or, without one, on whatever is behind it.
 * Give it a size or aspect with classes. Dimmed in dark mode either way.
 */
export function WideScene({ scene, gradient, className }: { scene: keyof typeof WIDE_SCENES; gradient?: AuthPanelGradient; className?: string }) {
  const Scene = WIDE_SCENES[scene];
  return (
    <div
      className={cn(
        'relative overflow-hidden',
        gradient ? cn('site-grain', GRADIENT_CLASS[gradient]) : '[filter:brightness(var(--site-panel-dim))]',
        className,
      )}
      aria-hidden="true"
    >
      <Scene />
    </div>
  );
}

/** Panel art: one wide people scene on its own gradient card, slightly tilted like the scene tiles. */
export function AuthWideArt({ scene, gradient }: { scene: keyof typeof WIDE_SCENES; gradient: AuthPanelGradient }) {
  return (
    <WideScene
      scene={scene}
      gradient={gradient}
      className="aspect-[2/1] w-full max-w-[500px] -rotate-2 rounded-[32px] shadow-[0_24px_48px_-20px_rgba(26,20,96,0.45)]"
    />
  );
}

/** Panel art: a cluster of three scene tiles, sized for the auth panel. */
export function AuthSceneArt({ scenes }: { scenes: [SceneKey, SceneKey, SceneKey] }) {
  return <SceneCluster scenes={scenes} className="w-full max-w-[460px]" />;
}

/**
 * Small fan of three scene tiles shown above the heading on phones and tablets, where the panel is hidden.
 * Same scenes as the panel's AuthSceneArt; the last one is in front in both.
 */
export function AuthMobileArt({ scenes }: { scenes: [SceneKey, SceneKey, SceneKey] }) {
  return (
    <div className="relative mx-auto h-[92px] w-[208px]" aria-hidden="true">
      <SceneTile scene={scenes[0]} tilt={-6} hover={false} className="absolute left-0 top-3 w-[72px] -rotate-6" />
      <SceneTile scene={scenes[1]} tilt={6} hover={false} order={1} className="absolute right-0 top-3 w-[72px] rotate-6" />
      <SceneTile scene={scenes[2]} hover={false} order={2} className="absolute left-1/2 top-0 z-10 w-[84px] -translate-x-1/2" />
    </div>
  );
}

interface AuthLayoutProps {
  /** Large heading. End it with a full stop, e.g. "Welcome back." */
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Mono label above the title, e.g. "Step 2 of 7". */
  eyebrow?: React.ReactNode;
  children: React.ReactNode;
  /** Links under the form, e.g. "No account yet? Sign up". */
  footer?: React.ReactNode;
  /** The illustrated right-hand panel on large screens. */
  panel?: AuthPanelProps;
  /** Replaces the illustrated panel with a plain one holding this content. */
  showcase?: React.ReactNode;
  /** Art shown above the heading below the large breakpoint, where the panel is hidden. */
  mobileArt?: React.ReactNode;
  /** Wider column for long forms (sign-up, onboarding). */
  wide?: boolean;
}

/** Panel used when a page does not pass its own. Generic content, no real names or numbers. */
function useDefaultPanel(): AuthPanelProps {
  const { t } = useI18n();
  return {
    gradient: 'blossom',
    art: <AuthWideArt scene="builder" gradient="ocean" />,
    eyebrow: t('common.site.auth.showcaseEyebrow', 'How it works'),
    headline: t('common.site.auth.showcaseHeadline', 'Real challenges from real organizations.'),
    points: [
      { icon: Users, text: t('common.site.auth.showcaseTeam', 'Form a team or go solo') },
      { icon: Trophy, text: t('common.site.auth.showcasePrize', 'Submit, get judged, get rewarded') },
    ],
  };
}

/** Shared layout for sign-in, sign-up, verification and onboarding screens. */
export function AuthLayout({ title, subtitle, eyebrow, children, footer, panel, showcase, mobileArt, wide = false }: AuthLayoutProps) {
  const { t } = useI18n();
  const defaultPanel = useDefaultPanel();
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
            {mobileArt && <div className="mb-7 lg:hidden">{mobileArt}</div>}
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
        <div className="sticky top-6 h-[calc(100vh-3rem)] min-h-[560px]">
          {showcase ? (
            <div className="flex h-full items-center justify-center rounded-panel bg-site-sunken p-10">{showcase}</div>
          ) : (
            <AuthPanel {...(panel ?? defaultPanel)} />
          )}
        </div>
      </aside>
    </div>
  );
}
