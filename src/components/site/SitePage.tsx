import * as React from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useSiteScope } from './primitives';

interface SitePageProps {
  children: React.ReactNode;
  header?: boolean;
  footer?: boolean;
  /** Classes for the <main> element. */
  className?: string;
}

// Remembered across pages so moving between tabs of one area (e.g. /community/teams) keeps its place.
let lastArea: string | null = null;

/** Opens a newly visited area at the top; back/forward and in-page anchors keep the browser's position. */
function useStartAtTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const area = pathname.split('/')[1] ?? '';
  React.useLayoutEffect(() => {
    const previous = lastArea;
    lastArea = area;
    if (previous === null || previous === area || navigationType === 'POP' || hash) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [area, navigationType, hash]);
}

/** Root of every public page: site theme, skip link, header, main landmark and footer. */
export function SitePage({ children, header = true, footer = true, className }: SitePageProps) {
  const { t } = useI18n();
  useSiteScope();
  useStartAtTop();
  return (
    <div className="site flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-site-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-site-canvas"
      >
        {t('common.site.nav.skip', 'Skip to content')}
      </a>
      {header && <Header />}
      <main id="main" tabIndex={-1} className={cn('flex-1 outline-none', header && 'pt-[72px]', className)}>
        {children}
      </main>
      {footer && <Footer />}
    </div>
  );
}
