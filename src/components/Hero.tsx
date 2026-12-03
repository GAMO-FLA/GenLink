import { Link } from 'react-router-dom';
import { Heading, Panel, PillButton, Section } from '@/components/site';
import { HeroCollage } from '@/components/landing/HeroCollage';
import { SHOW_LIVE_DATA } from '@/config/features';
import { useI18n } from '@/contexts/I18nContext';

/** Landing hero: one inset pastel panel with the headline on the left and the collage on the right. */
export const Hero = () => {
  const { t } = useI18n();

  return (
    <Section flush width="wide" className="pt-4 md:pt-6">
      <Panel
        gradient="blossom"
        className="grid items-center gap-10 overflow-visible px-6 pb-10 pt-8 sm:px-10 md:pt-10 lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-6 lg:py-0 lg:pl-14 lg:pr-4 xl:pl-20 xl:pr-8"
      >
        <div className="max-w-[600px] text-[#131619] sm:mx-auto sm:text-center lg:mx-0 lg:text-left">
          <Heading level={1} className="text-[#131619]">
            {t('common.site.home.heroTitle', 'Real Problems, Practical Innovations')}
          </Heading>
          <p className="site-lede mt-6 max-w-[30rem] text-[#131619]/75 sm:mx-auto lg:mx-0">
            {t(
              'common.site.home.heroLede',
              'GenLink is where organizations post innovation challenges and builders team up, submit projects and win prizes.',
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3 sm:justify-center lg:justify-start">
            <PillButton asChild className="focus-visible:outline-[#131619]">
              <Link to="/signup">{t('common.site.home.heroPrimary', 'Get started')}</Link>
            </PillButton>
            <PillButton
              asChild
              variant="outline"
              className="border-[#131619] text-[#131619] hover:bg-[#131619] hover:text-[#fff] focus-visible:outline-[#131619]"
            >
              {/* Without live data /challenges is a placeholder for signed-out visitors, so stay on the page. */}
              {SHOW_LIVE_DATA ? (
                <Link to="/challenges">{t('common.site.home.heroSecondary', 'View challenges')}</Link>
              ) : (
                <a href="#how-it-works">{t('common.site.home.heroSecondaryHow', 'See how it works')}</a>
              )}
            </PillButton>
          </div>
        </div>
        <HeroCollage className="order-first mx-auto max-w-[400px] lg:order-none lg:-my-6 lg:max-w-[660px]" />
      </Panel>
    </Section>
  );
};
