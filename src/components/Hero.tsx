import { Link } from 'react-router-dom';
import { Heading, Panel, PillButton, Section } from '@/components/site';
import { HeroCollage } from '@/components/landing/HeroCollage';
import { useI18n } from '@/contexts/I18nContext';

/** Landing hero: one inset pastel panel with the headline on the left and the collage on the right. */
export const Hero = () => {
  const { t } = useI18n();

  return (
    <Section flush width="wide" className="pt-4 md:pt-6">
      <Panel
        gradient="blossom"
        className="grid items-center gap-10 overflow-visible px-6 pb-8 pt-12 sm:px-10 md:pt-16 lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-6 lg:py-0 lg:pl-14 lg:pr-4 xl:pl-20 xl:pr-8"
      >
        <div className="max-w-[600px] text-[#131619]">
          <Heading level={1} className="text-[#131619]">
            {t('common.site.home.heroTitle', 'Real problems, solved together')}
          </Heading>
          <p className="site-lede mt-6 max-w-[30rem] text-[#131619]/75">
            {t(
              'common.site.home.heroLede',
              'GenLink is where organizations post innovation challenges and builders team up, submit projects and win prizes.',
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PillButton asChild>
              <Link to="/signup">{t('common.site.home.heroPrimary', 'Get started')}</Link>
            </PillButton>
            <PillButton
              asChild
              variant="outline"
              className="border-[#131619] text-[#131619] hover:bg-[#131619] hover:text-[#fff]"
            >
              <Link to="/challenges">{t('common.site.home.heroSecondary', 'View challenges')}</Link>
            </PillButton>
          </div>
        </div>
        <HeroCollage className="mx-auto max-w-[400px] lg:-my-6 lg:max-w-[660px]" />
      </Panel>
    </Section>
  );
};
