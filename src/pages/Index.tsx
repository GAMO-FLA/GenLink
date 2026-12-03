import { Link } from 'react-router-dom';
import { Hero } from '@/components/Hero';
import { Partners } from '@/components/Partners';
import { LiveStats } from '@/components/LiveStats';
import FeaturedChallenges from '@/components/FeaturedChallenges';
import FeaturedProjects from '@/components/FeaturedProjects';
import RecentWinners from '@/components/RecentWinners';
import { FeatureRows } from '@/components/landing/FeatureRows';
import { WhoItsFor } from '@/components/landing/WhoItsFor';
import { HairlineList, Heading, Lede, MonoLabel, Panel, PillButton, Section, SiteCard, SiteFAQ, SitePage } from '@/components/site';
import { SHOW_LIVE_DATA } from '@/config/features';
import { useI18n } from '@/contexts/I18nContext';

const Index = () => {
  const { t } = useI18n();

  const paths = [
    {
      label: t('common.site.home.pathBuildersLabel', 'For builders'),
      title: t('common.site.home.pathBuildersTitle', 'Bring your skills'),
      body: t(
        'common.site.home.pathBuildersBody',
        'Create a free account, add your skills and links, and enter the challenges that interest you.',
      ),
      items: [
        t('common.site.home.pathBuildersItem1', 'Free to join and take part'),
        t('common.site.home.pathBuildersItem2', 'In English, French, Kinyarwanda or Swahili'),
        t('common.site.home.pathBuildersItem3', 'Made in Kigali'),
      ],
      actions: [{ to: '/signup', label: t('common.site.home.pathBuildersCta', 'Join GenLink') }],
    },
    {
      label: t('common.site.home.pathOrgsLabel', 'For organizations'),
      title: t('common.site.home.pathOrgsTitle', 'Bring your problem'),
      body: t(
        'common.site.home.pathOrgsBody',
        'Create an organization account. Once it is approved, you publish and run challenges from your partner dashboard.',
      ),
      items: [
        t('common.site.home.pathOrgsItem1', 'Prizes in RWF, KES, NGN, USD and more'),
        t('common.site.home.pathOrgsItem2', 'Criteria and judges published on each challenge'),
        t('common.site.home.pathOrgsItem3', 'Invite colleagues to manage challenges with you'),
      ],
      actions: [
        { to: '/organizers', label: t('common.site.home.pathOrgsCta', 'How hosting works') },
        { to: '/signup?type=partner', label: t('common.site.home.pathOrgsSignup', 'Create organization account') },
      ],
    },
  ];

  const faqs = [
    {
      q: t('common.landing.faq.q1', 'What is GenLink?'),
      a: t(
        'common.landing.faq.a1',
        'GenLink is a platform for innovation challenges and hackathons. Organizations post real problems, and innovators compete individually or in teams to solve them for prizes and recognition.',
      ),
    },
    {
      q: t('common.landing.faq.q2', 'Does it cost anything to take part?'),
      a: t('common.landing.faq.a2', 'No. Creating an innovator account and joining public challenges is free.'),
    },
    {
      q: t('common.landing.faq.q3', 'Can I take part without a team?'),
      a: t(
        'common.landing.faq.a3',
        'Yes. You can compete on your own, or form a team when the challenge allows it. Each challenge shows whether teams are allowed and the maximum team size.',
      ),
    },
    {
      q: t('common.landing.faq.q4', 'How are winners chosen?'),
      a: t(
        'common.landing.faq.a4',
        "Each challenge publishes its evaluation criteria. The organizer's judges score submissions, and results are announced on the challenge page once scores are released.",
      ),
    },
    {
      q: t('common.landing.faq.q5', 'How do I receive prize money?'),
      a: t(
        'common.landing.faq.a5',
        "When results are released, prizes are credited to the winner's GenLink wallet (or the team wallet for team winners), where they can request a withdrawal.",
      ),
    },
    {
      q: t('common.landing.faq.q6', 'I represent an organization. How do I host a challenge?'),
      a: t(
        'common.landing.faq.a6',
        'Create an organization account. Once it is approved, you can create and publish challenges from your partner dashboard. See the For Organizers page for details.',
      ),
    },
  ];

  return (
    <SitePage>
      <Hero />

      {/* Proof from real records: only once SHOW_LIVE_DATA is on (src/config/features.ts). */}
      {SHOW_LIVE_DATA && (
        <>
          <Partners />
          <LiveStats />
        </>
      )}

      <FeatureRows />

      <Section>
          <p className="mx-auto max-w-[20ch] text-balance text-center text-[clamp(2.125rem,1.2rem+4vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-site-body/70">
            {t('common.site.home.statement', 'A clear brief, a fair score and a prize that reaches the winner.')}
          </p>
      </Section>

      <WhoItsFor />

      {SHOW_LIVE_DATA && (
        <div id="happening-now">
          <Section>
            <Heading level={2} className="text-center">
              {t('common.site.home.liveTitle', 'Happening now')}
            </Heading>
          </Section>
          <FeaturedChallenges />
          <FeaturedProjects />
          <RecentWinners />
        </div>
      )}

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {paths.map((path) => (
            <SiteCard key={path.label} as="article" className="flex flex-col md:p-10 lg:p-12">
              <MonoLabel>{path.label}</MonoLabel>
              <Heading level={3} className="mt-5">
                {path.title}
              </Heading>
              <p className="mt-4 max-w-[30rem] text-pretty leading-6 text-site-body">{path.body}</p>
              <HairlineList items={path.items} className="mb-8 mt-8 border-b" />
              <div className="mt-auto flex flex-wrap gap-3">
                {path.actions.map((action) => (
                  <PillButton key={action.to} asChild variant="outline" className="max-w-full">
                    <Link to={action.to}>
                      <span className="truncate">{action.label}</span>
                    </Link>
                  </PillButton>
                ))}
              </div>
            </SiteCard>
          ))}
        </div>
      </Section>

      <Section>
        <Heading level={2} className="mx-auto max-w-[14ch] text-center">
          {t('common.site.home.ctaTitle', 'Your next challenge starts here')}
        </Heading>
        <Panel className="relative mx-auto mt-10 flex max-w-4xl flex-col items-center px-6 py-12 text-center md:mt-14 md:py-20">
          {/* Corner art echoing the hero collage; fixed art colours. */}
          <div className="pointer-events-none absolute inset-0 hidden [filter:brightness(var(--site-panel-dim))] md:block" aria-hidden="true">
            <span className="site-grain absolute -bottom-10 -left-8 isolate size-32 rounded-[24px] bg-[linear-gradient(135deg,#ffc24b,#ff7a59_48%,#ff4fa3)]" />
            <span className="site-grain absolute -bottom-16 left-16 isolate size-28 rounded-[24px] bg-[linear-gradient(200deg,#19e0c7,#1f8fff_55%,#3b2bd6)]" />
            <span className="site-grain absolute -bottom-10 -right-8 isolate size-32 rounded-[24px] bg-[linear-gradient(150deg,#f6e56b,#9be36a_50%,#2fc98f)]" />
            <span className="site-grain absolute -bottom-16 right-16 isolate size-28 rounded-[24px] bg-[linear-gradient(180deg,#b9a2ff,#e6c4f5_55%,#ffd9e6)]" />
          </div>
          <Lede className="relative max-w-[34rem]">
            {t(
              'common.site.home.ctaLede',
              'Open a free account to enter challenges, or tell us about your organization to host one.',
            )}
          </Lede>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <PillButton asChild size="lg">
              <Link to="/signup">{t('common.site.home.ctaPrimary', 'Create account')}</Link>
            </PillButton>
            <PillButton asChild size="lg" variant="outline">
              <Link to="/organizers">{t('common.site.home.ctaSecondary', 'Host a challenge')}</Link>
            </PillButton>
          </div>
        </Panel>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Heading level={2} className="!text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)]">
              {t('common.site.home.faqTitle', 'Questions, answered')}
            </Heading>
            <p className="mt-5 leading-6 text-site-body">
              {t('common.landing.faq.moreQuestions', 'Still have questions?')}{' '}
              <Link to="/help" className="site-link">
                {t('common.landing.faq.visitHelp', 'Visit the Help Center')}
              </Link>
            </p>
          </div>
          <SiteFAQ items={faqs} className="lg:col-span-8" />
        </div>
      </Section>
    </SitePage>
  );
};

export default Index;
