import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { SHOW_LIVE_DATA } from '@/config/features';

/** Placeholder shown in place of a page that has no real data yet. */
function ComingSoon() {
  const { t } = useI18n();

  // Keep search engines from indexing the placeholder under these addresses.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 pt-32 pb-24">
        <div className="max-w-xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">
            <span className="gradient-text">{t('common.comingSoon.title', 'Coming soon')}</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-pretty">
            {t('common.comingSoon.subtitle', 'This part of GenLink is not open yet. Check back soon.')}
          </p>
          <Link to="/">
            <Button size="lg" className="gap-2">
              {t('common.comingSoon.home', 'Back to home')}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/**
 * Wraps public pages that show platform data (challenges, projects, community, profiles, teams, events).
 * While SHOW_LIVE_DATA is off, signed-out visitors see a placeholder instead of the page, so no
 * leftover test records are exposed. Signed-in accounts keep access because their dashboards link here.
 * Turning SHOW_LIVE_DATA on opens these pages to everyone.
 */
export function LiveDataRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (SHOW_LIVE_DATA || user) return <>{children}</>;
  return <ComingSoon />;
}
