import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { Trophy, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { MonoLabel, useSiteScope } from './primitives';
import { SiteLanguageMenu, SiteLogo, SiteThemeToggle } from './controls';
import { SceneDeck, type SceneKey } from './SceneArt';
import { StepTransition } from './Steps';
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
  /** Change it to fade the card's text over to new content (e.g. once per step). Also keeps the headline two lines tall. */
  contentKey?: React.Key;
}

/**
 * The right-hand panel of the auth screens: a site gradient holding brand art, with a white card at the foot.
 * The gradient sits on its own layer so the dark-mode dim never touches the card or its text.
 */
export function AuthPanel({ gradient = 'blossom', art, eyebrow, headline, points, children, contentKey }: AuthPanelProps) {
  const reduced = useReducedMotion() ?? false;
  const content = (
    <>
      <MonoLabel as="p">{eyebrow}</MonoLabel>
      {children ?? (
        <>
          <p className={cn('site-h4 mt-3 text-balance', contentKey !== undefined && 'min-h-[2lh]')}>{headline}</p>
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
    </>
  );
  return (
    <div className="relative isolate flex h-full flex-col gap-8 overflow-hidden rounded-panel p-10 xl:p-12">
      <div className={cn('site-grain !absolute inset-0 -z-10', GRADIENT_CLASS[gradient])} />
      <div className="flex min-h-0 flex-1 items-center justify-center">{art}</div>
      <div className="mx-auto w-full max-w-[460px] rounded-card bg-site-card p-7 shadow-site-lg">
        {contentKey === undefined ? (
          content
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={contentKey}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } }}
              exit={reduced ? { opacity: 0, transition: { duration: 0.12 } } : { opacity: 0, y: -6, transition: { duration: 0.12, ease: 'easeIn' } }}
            >
              {content}
            </motion.div>
          </AnimatePresence>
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

/**
 * Panel art: a deck of scene cards. Change `active` (e.g. to the step index) and the front card swings back while the
 * next one comes forward; leave it at 0 for a still deck.
 */
export function AuthDeckArt({ scenes, active = 0 }: { scenes: SceneKey[]; active?: number }) {
  return <SceneDeck scenes={scenes} active={active} className="w-full max-w-[460px]" />;
}

/** The same deck, small, for above the heading on phones and tablets where the panel is hidden. */
export function AuthMobileDeck({ scenes, active = 0 }: { scenes: SceneKey[]; active?: number }) {
  return <SceneDeck scenes={scenes} active={active} className="mx-auto w-[136px] sm:w-[168px]" />;
}

/** The panel's wide scene, small, for above the heading on phones and tablets where the panel is hidden. */
export function AuthMobileWideArt({ scene, gradient }: { scene: keyof typeof WIDE_SCENES; gradient: AuthPanelGradient }) {
  return (
    <WideScene
      scene={scene}
      gradient={gradient}
      className="mx-auto aspect-[2/1] w-[184px] -rotate-2 rounded-[18px] shadow-[0_14px_30px_-14px_rgba(26,20,96,0.5)] sm:w-[220px]"
    />
  );
}

export type AuthStatusTone = 'neutral' | 'success' | 'danger';

export interface AuthStatus {
  /** A lucide icon element, e.g. <Mail />. */
  icon: React.ReactNode;
  tone?: AuthStatusTone;
}

const STATUS_TONE: Record<AuthStatusTone, string> = {
  neutral: 'bg-site-sunken text-site-ink',
  success: 'bg-site-success/10 text-site-success',
  danger: 'bg-site-danger/10 text-site-danger',
};
const BADGE_TONE: Record<AuthStatusTone, string> = {
  neutral: 'text-site-ink',
  success: 'text-site-success',
  danger: 'text-site-danger',
};

/** Round status icon: large above the heading, or a small badge pinned to the phone art. Decorative. */
function AuthStatusIcon({ icon, tone = 'neutral', badge = false, className }: AuthStatus & { badge?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex items-center justify-center rounded-full',
        badge
          ? cn('size-10 bg-site-card shadow-site-lg ring-4 ring-site-canvas [&_svg]:size-[18px]', BADGE_TONE[tone])
          : cn('size-14 [&_svg]:size-6', STATUS_TONE[tone]),
        className,
      )}
    >
      {icon}
    </span>
  );
}

interface AuthLayoutProps {
  /** Large heading. End it with a full stop, e.g. "Welcome back." */
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Mono label above the title, e.g. "Step 2 of 7". */
  eyebrow?: React.ReactNode;
  /**
   * Status of a one-screen page (link sent, link expired…): a round icon above the heading. On phones, when there is
   * mobile art, it is pinned to the art as a badge instead, so the picture and the icon do not stack up.
   */
  status?: AuthStatus;
  /** Shown above the heading and kept still while the heading changes, e.g. a StepProgress. */
  progress?: React.ReactNode;
  /** For stepped forms: when this changes, the heading slides over like the step below it. */
  stepKey?: React.Key;
  /** 1 when moving forward, -1 when moving back. */
  stepDirection?: number;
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
export function AuthLayout({
  title,
  subtitle,
  eyebrow,
  status,
  progress,
  stepKey,
  stepDirection = 1,
  children,
  footer,
  panel,
  showcase,
  mobileArt,
  wide = false,
}: AuthLayoutProps) {
  const { t } = useI18n();
  const defaultPanel = useDefaultPanel();
  useSiteScope();
  const heading = (
    <>
      <h1 className="site-h1 !text-[1.875rem] !leading-[1.1] sm:!text-[2.375rem] lg:!text-[clamp(2.25rem,1.6rem+2.4vw,2.875rem)] lg:!leading-none">{title}</h1>
      {subtitle && <p className="mx-auto mt-2.5 max-w-[36ch] text-[15px] leading-6 text-site-body text-balance sm:mt-4 sm:text-base">{subtitle}</p>}
    </>
  );
  return (
    <div className="site min-h-screen lg:grid lg:grid-cols-2">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-site-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-site-canvas"
      >
        {t('common.site.nav.skip', 'Skip to content')}
      </a>

      <div className="flex min-h-[100dvh] flex-col px-4 pt-2 sm:px-6 sm:pt-4 lg:min-h-screen lg:py-10">
        {/* Phones and tablets: one compact bar with the logo and the language and theme controls. */}
        <header className="flex items-center justify-between gap-2 lg:justify-center">
          <SiteLogo className="[&_img]:h-7 [&_span]:text-[20px] lg:[&_img]:h-8 lg:[&_span]:text-[22px]" />
          <div className="-mr-2 flex items-center lg:hidden">
            <SiteLanguageMenu align="end" compact />
            <SiteThemeToggle />
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className={cn(
            'mx-auto flex w-full flex-1 flex-col pb-6 pt-5 outline-none sm:pt-12',
            // A stepped form hangs from a fixed point so the heading stays put while steps of different heights swap.
            stepKey === undefined ? 'sm:justify-center sm:pb-12 lg:py-10' : 'lg:pb-10 lg:pt-[max(3rem,11vh)]',
            wide ? 'max-w-[520px]' : 'max-w-[400px]',
          )}
        >
          <div className="text-center">
            {mobileArt && (
              <div className="relative mx-auto mb-4 w-fit sm:mb-6 lg:hidden">
                {mobileArt}
                {status && <AuthStatusIcon {...status} badge className="absolute -bottom-2 right-0" />}
              </div>
            )}
            {status && <AuthStatusIcon {...status} className={cn('mx-auto mb-5', mobileArt && 'hidden lg:flex')} />}
            {progress && <div className="mx-auto mb-5 max-w-[320px] sm:mb-7">{progress}</div>}
            {eyebrow && <MonoLabel as="p" className="mb-3 sm:mb-4">{eyebrow}</MonoLabel>}
            {stepKey === undefined ? (
              heading
            ) : (
              <StepTransition stepKey={stepKey} direction={stepDirection}>
                {heading}
              </StepTransition>
            )}
          </div>
          <div className="mt-6 sm:mt-8 lg:mt-10">{children}</div>
          {footer && <div className="mt-6 text-center text-[15px] text-site-ink sm:mt-8">{footer}</div>}
        </main>

        <footer className="hidden items-center justify-center gap-1 lg:flex">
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
