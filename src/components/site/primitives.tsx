import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

/** Marks the document as a site page so the theme also reaches portalled menus, sheets and dialogs. */
export function useSiteScope() {
  React.useLayoutEffect(() => {
    document.body.classList.add('site');
    return () => document.body.classList.remove('site');
  }, []);
}

const WIDTHS = {
  narrow: 'max-w-3xl',
  default: 'max-w-[1280px]',
  wide: 'max-w-[1440px]',
} as const;

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  width?: keyof typeof WIDTHS;
  /** Drop the standard 96px top padding (for the first block under the header, or stacked blocks). */
  flush?: boolean;
}

/** Standard page section: one canvas, 96px rhythm, 24px gutters. */
export function Section({ width = 'default', flush = false, className, children, ...props }: SectionProps) {
  return (
    <section className={cn(!flush && 'pt-16 md:pt-24', className)} {...props}>
      <div className={cn('mx-auto w-full px-4 sm:px-6', WIDTHS[width])}>{children}</div>
    </section>
  );
}

type HeadingLevel = 1 | 2 | 3 | 4;

// Written out in full so Tailwind keeps these classes in the stylesheet.
const HEADING_CLASS: Record<HeadingLevel, string> = { 1: 'site-h1', 2: 'site-h2', 3: 'site-h3', 4: 'site-h4' };

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level: HeadingLevel;
  /** Render a different tag than the visual level (keep the document outline correct). */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
}

export function Heading({ level, as, className, ...props }: HeadingProps) {
  return React.createElement(as ?? `h${level}`, { className: cn(HEADING_CLASS[level], className), ...props });
}

export function Lede({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('site-lede', className)} {...props} />;
}

interface MonoLabelProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'span' | 'p' | 'div' | 'h2' | 'h3' | 'dt';
}

/** Uppercase monospace micro-label: stat captions, column titles, step counters. */
export function MonoLabel({ as: Tag = 'span', className, ...props }: MonoLabelProps) {
  return <Tag className={cn('site-mono text-site-body', className)} {...props} />;
}

interface SiteCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  /** Passed through when `as` is a button, anchor or router Link. */
  type?: 'button' | 'submit' | 'reset';
  href?: string;
  to?: string;
  padded?: boolean;
  /** Adds hover lift; use only when the whole card is a link or button. */
  interactive?: boolean;
}

export const SiteCard = React.forwardRef<HTMLElement, SiteCardProps>(
  ({ as = 'div', padded = true, interactive = false, className, ...props }, ref) =>
    React.createElement(as, {
      ref,
      className: cn(
        'rounded-card border border-site-hairline bg-site-card text-site-ink shadow-site',
        padded && 'p-6 md:p-8',
        interactive &&
          'block transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-site-ink/20 hover:shadow-site-lg motion-reduce:hover:translate-y-0',
        className,
      ),
      ...props,
    }),
);
SiteCard.displayName = 'SiteCard';

export type PanelGradient = 'plain' | 'sunrise' | 'meadow' | 'ocean' | 'blossom' | 'dusk';

// Written out in full so Tailwind keeps these classes in the stylesheet.
const PANEL_CLASS: Record<PanelGradient, string> = {
  plain: 'border border-site-hairline bg-site-card shadow-site',
  sunrise: 'site-gradient-sunrise site-grain',
  meadow: 'site-gradient-meadow site-grain',
  ocean: 'site-gradient-ocean site-grain',
  blossom: 'site-gradient-blossom site-grain',
  dusk: 'site-gradient-dusk site-grain',
};

interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  gradient?: PanelGradient;
}

/** Large framed panel. Coloured gradients are for holding a white card or art, never body text. */
export function Panel({ gradient = 'plain', className, ...props }: PanelProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-panel',
        PANEL_CLASS[gradient],
        className,
      )}
      {...props}
    />
  );
}

const TAG_TONES = {
  neutral: 'bg-site-sunken text-site-body',
  accent: 'bg-site-accent text-site-on-accent',
  success: 'bg-site-success/10 text-site-success',
  warning: 'bg-site-warning/10 text-site-warning',
  danger: 'bg-site-danger/10 text-site-danger',
} as const;

interface StatusTagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof TAG_TONES;
}

export function StatusTag({ tone = 'neutral', className, ...props }: StatusTagProps) {
  return (
    <span
      className={cn('site-mono inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px]', TAG_TONES[tone], className)}
      {...props}
    />
  );
}

/** Short list separated by hairlines, as used beside feature panels. */
export function HairlineList({ items, className }: { items: React.ReactNode[]; className?: string }) {
  return (
    <ul className={cn('divide-y divide-site-hairline border-t border-site-hairline text-sm text-site-body', className)}>
      {items.map((item, i) => (
        <li key={i} className="py-3">
          {item}
        </li>
      ))}
    </ul>
  );
}

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/** Reveals content once as it scrolls into view. Static under reduced motion and in print. */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduce = useReducedMotion();
  // No hidden starting state when motion is reduced: the content is simply there.
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={cn('site-reveal', className)}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.25, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  );
}
