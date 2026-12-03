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
            <span className="gradient-text-primary">{titleLine2}</span>
          </>
        )}
      </h2>
      {subtitle && <p className="text-lg text-muted-foreground leading-relaxed text-pretty">{subtitle}</p>}
    </div>
  );
}

/** Standard section wrapper with the subtle grid background used across the landing page. */
export function LandingSection({ children, id, muted = false }: { children: ReactNode; id?: string; muted?: boolean }) {
  return (
    <section id={id} className={`relative py-24 overflow-hidden ${muted ? 'bg-slate-100 dark:bg-muted/20' : 'bg-background'}`}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-tech-grid opacity-[0.01]" />
      </div>
      <div className="container mx-auto px-4 relative z-10">{children}</div>
    </section>
  );
}
