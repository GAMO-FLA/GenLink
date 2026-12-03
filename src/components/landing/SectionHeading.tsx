import type { ReactNode } from 'react';

interface SectionHeadingProps {
  titleLine1: string;
  titleLine2?: string;
  subtitle?: string;
  align?: 'center' | 'left';
}

/** Shared heading used by the informational landing sections (two-tone title + subtitle). */
export function SectionHeading({ titleLine1, titleLine2, subtitle, align = 'center' }: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div className={centered ? 'max-w-3xl mx-auto text-center mb-14' : 'max-w-2xl mb-14'}>
      <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
        <span className="gradient-text">{titleLine1}</span>
        {titleLine2 && (
          <>
            <br />
            <span className="gradient-text-primary dark:from-accent-400 dark:to-accent-300">{titleLine2}</span>
          </>
        )}
      </h2>
      {subtitle && <p className="text-lg text-muted-foreground leading-relaxed text-pretty">{subtitle}</p>}
    </div>
  );
}

export type SectionTone = 'base' | 'muted' | 'accent' | 'inverse';

// Tone -> classes. Page sections must pick a tone here instead of writing bg-* classes of their own.
const TONE_CLASSES: Record<SectionTone, string> = {
  base: 'bg-background',
  muted: 'bg-section-muted',
  accent: 'bg-section-accent',
  inverse: 'section-inverse',
};

/**
 * Standard section wrapper for public pages: consistent padding, container, and a background tone.
 * `muted` is a deprecated alias for tone="muted".
 */
export function LandingSection({
  children,
  id,
  tone,
  muted = false,
}: {
  children: ReactNode;
  id?: string;
  tone?: SectionTone;
  muted?: boolean;
}) {
  const resolved: SectionTone = tone ?? (muted ? 'muted' : 'base');
  return (
    <section id={id} className={`relative py-24 overflow-hidden ${TONE_CLASSES[resolved]}`}>
      <div className="container mx-auto px-4 relative z-10">{children}</div>
    </section>
  );
}
