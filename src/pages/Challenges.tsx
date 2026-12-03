import { Link } from 'react-router-dom';
import PublicChallenges from '@/components/challenges/PublicChallenges';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { CornerScenes, Heading, Panel, PillButton, Section, SitePage } from '@/components/site';

const Challenges = () => {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  return (
    <SitePage>
      <PublicChallenges />

      {/* Signed-in visitors already have an account, so the sign-up prompt is for guests only. */}
      {!loading && !user && (
        <Section className="pb-16 md:pb-24">
          <Panel gradient="ocean" className="px-6 py-14 text-center md:px-10 md:py-20">
            <CornerScenes scenes={['farming', 'education', 'mobileMoney', 'energy']} />
            {/* Text on a coloured panel keeps one colour in both themes. */}
            <Heading level={2} className="site-h2 relative mx-auto max-w-[16ch] text-[#fff]">
              {t('common.site.challenges.ctaTitle', 'Ready to take one on?')}
            </Heading>
            <PillButton asChild variant="white" size="lg" className="relative mt-8">
              <Link to="/signup">{t('common.site.challenges.ctaAction', 'Sign up')}</Link>
            </PillButton>
          </Panel>
        </Section>
      )}
    </SitePage>
  );
};

export default Challenges;
