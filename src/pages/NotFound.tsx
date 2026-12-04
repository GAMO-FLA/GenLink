import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CornerScenes, Heading, MonoLabel, Panel, PanelScene, PillButton, Section, SitePage } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';

/** Shown for any address the site doesn't have, with the header and footer so there is always a way back. */
export default function NotFound() {
  const { t } = useI18n();

  // A missing page should never be indexed.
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
      <Section flush className="w-full py-16 md:py-24">
        <Panel gradient="blossom" className="px-6 py-14 text-center md:py-28">
          <CornerScenes scenes={['logistics', 'water', 'farming', 'education']} />
          <PanelScene scene="logistics" />
          <MonoLabel as="p" className="relative text-[#131619]/70">
            {t('common.site.notFound.eyebrow', 'Error 404')}
          </MonoLabel>
          <Heading level={1} className="relative mt-5 text-[#131619]">
            {t('common.site.notFound.title', 'This page took a wrong turn')}
          </Heading>
          <p className="site-lede relative mx-auto mt-5 max-w-md text-[#131619]/75">
            {t('common.site.notFound.subtitle', 'The address may be mistyped, or the page has moved.')}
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
