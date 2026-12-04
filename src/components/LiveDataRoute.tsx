import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CornerScenes, Heading, MonoLabel, Panel, PanelScene, PillButton, Section, SitePage } from '@/components/site';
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
    <SitePage className="flex items-center">
      <Section flush className="w-full py-24">
        <Panel gradient="blossom" className="px-6 py-20 text-center md:py-28">
          <CornerScenes scenes={['water', 'logistics', 'education', 'farming']} />
          <PanelScene scene="water" />
          <MonoLabel as="p" className="relative text-[#131619]/70">
            {t('common.site.comingSoon.eyebrow', 'Not open yet')}
          </MonoLabel>
          <Heading level={1} className="relative mt-5 text-[#131619]">
            {t('common.comingSoon.title', 'Coming soon')}
          </Heading>
          <p className="site-lede relative mx-auto mt-5 max-w-md text-[#131619]/75">
            {t('common.comingSoon.subtitle', 'This part of GenLink is not open yet. Check back soon.')}
          </p>
          <PillButton asChild variant="white" className="relative mt-8">
            <Link to="/">
              {t('common.comingSoon.home', 'Back to home')}
              <ArrowRight aria-hidden="true" />
            </Link>
          </PillButton>
        </Panel>
      </Section>
    </SitePage>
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
