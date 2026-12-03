import PublicChallenges from '@/components/challenges/PublicChallenges';
import { useI18n } from '@/contexts/I18nContext';
import { Heading, Panel, PillButton, Section, SitePage } from '@/components/site';

const Challenges = () => {
  const { t } = useI18n();
  return (
    <SitePage>
      <PublicChallenges />

      <Section className="pb-16 md:pb-24">
        <Panel gradient="ocean" className="px-6 py-14 text-center md:px-10 md:py-20">
          {/* Text on a coloured panel keeps one colour in both themes. */}
          <Heading level={2} className="site-h2 mx-auto max-w-[16ch] text-[#fff]">
            {t('common.site.challenges.ctaTitle', 'Ready to take one on?')}
          </Heading>
          <PillButton asChild variant="white" size="lg" className="mt-8">
            <a href="/signup">{t('common.site.challenges.ctaAction', 'Sign up')}</a>
          </PillButton>
        </Panel>
      </Section>
    </SitePage>
  );
};

export default Challenges;
