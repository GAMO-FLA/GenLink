import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Globe, Link2, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import {
  SitePage, SceneTile, DriftGroup, Section, Heading, Lede, MonoLabel, PillButton, SiteCard, Panel, StatusTag,
  HairlineList, SiteFAQ, type PanelGradient,
} from '@/components/site';

const SIGNUP_PARTNER = '/signup?type=partner';

/** Hero wash: the blossom panel re-tinted yellow and green so this page does not repeat the home hero. */
const HERO_WASH = {
  background:
    'radial-gradient(110% 80% at 0% 0%, #cdeebb 0%, transparent 60%), ' +
    'radial-gradient(90% 80% at 100% 0%, #d3f0c4 0%, transparent 65%), ' +
    'linear-gradient(180deg, #d4f1c5 0%, #dcefe3 50%, #cfead9 82%, #b9e6e4 100%)',
};

/** White product card that sits inside a gradient panel. */
function MockCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className={cn('border border-site-hairline bg-site-card text-site-ink shadow-site-lg', className)}
    >
      {children}
    </div>
  );
}

function MockRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="min-w-0 text-sm text-site-body">{label}</span>
      <span className="shrink-0 text-sm font-medium tabular-nums text-site-ink">{value}</span>
    </div>
  );
}

interface FeatureRowProps {
  step: string;
  name: string;
  body: string;
  items: string[];
  gradient: PanelGradient;
  flip?: boolean;
  children: ReactNode;
}

/** Gradient panel with a product mock on one side, name, paragraph and three hairline items on the other. */
function FeatureRow({ step, name, body, items, gradient, flip = false, children }: FeatureRowProps) {
  return (
      <div className="max-lg:rounded-[28px] max-lg:bg-site-canvas max-lg:p-2.5 max-lg:pb-7 grid items-center gap-6 lg:grid-cols-12 lg:gap-16">
        <div className={cn('px-3 lg:col-span-4 lg:px-0', flip ? 'lg:order-2' : 'lg:order-1')}>
          <MonoLabel>{step}</MonoLabel>
          <Heading level={3} className="mt-4">{name}</Heading>
          <p className="mt-4 leading-7 text-site-body text-pretty">{body}</p>
          <HairlineList className="mt-6" items={items} />
        </div>
        <Panel
          gradient={gradient}
          className={cn(
            'order-first !rounded-card pl-5 pt-5 sm:pl-10 sm:pt-10 lg:col-span-8 lg:pl-12 lg:pt-12',
            flip ? 'lg:order-1' : 'lg:order-2',
          )}
        >
          {children}
        </Panel>
      </div>
  );
}

const Organizers = () => {
  const { t } = useI18n();

  const faqs = [
    {
      q: t('common.organizers.faq.q1', 'Who can host a challenge on GenLink?'),
      a: t('common.organizers.faq.a1', 'Companies, startups, public institutions, NGOs, universities and innovation hubs. Create an organization account and we will review it before your first challenge goes live.'),
    },
    {
      q: t('common.organizers.faq.q2', 'Can I run a private challenge?'),
      a: t('common.organizers.faq.a2', 'Yes. Challenges can be public, unlisted (only people with the link can see them) or private, where only the people you invite can view and join.'),
    },
    {
      q: t('common.organizers.faq.q3', 'Who judges the submissions?'),
      a: t('common.organizers.faq.a3', 'You do. You define the evaluation criteria, list your judges on the challenge page, and score submissions from your dashboard.'),
    },
    {
      q: t('common.organizers.faq.q4', 'How are prizes paid out?'),
      a: t('common.organizers.faq.a4', "You set the prize amounts and currency when creating the challenge. When you release the results, prizes are credited to the winners' GenLink wallets, or to the team wallet for team winners."),
    },
    {
      q: t('common.organizers.faq.q5', 'Can several people from my organization manage a challenge?'),
      a: t('common.organizers.faq.a5', 'Yes. Add colleagues to your organization from the partner dashboard settings and work on challenges together.'),
    },
  ];

  const example = t('common.site.organizers.mock.example', 'Example');

  return (
    <SitePage>
      {/* Hero */}
      <div className="px-3 pt-3 sm:px-6 sm:pt-4">
        <Panel gradient="blossom" style={HERO_WASH} className="mx-auto max-w-[1440px]">
          <div className="mx-auto grid max-w-[1280px] items-center gap-6 px-5 py-8 sm:gap-12 sm:px-10 sm:py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-16 lg:px-12 lg:py-28">
            <div>
              {/* Phones: the shorter subtitle is the heading, so the scene cards above can be bigger. */}
              <h1 className="site-h1 text-balance !text-[#131619] max-sm:!text-[32px] max-sm:!leading-[1.1]">
                <span className="max-sm:hidden">{t('common.site.organizers.hero.title', 'Turn hard problems into working solutions')}</span>
                <span className="sm:hidden">{t('common.organizers.hero.subtitle', 'Host challenges and hackathons. Reach the people who can solve them.')}</span>
              </h1>
              <p className="site-lede mt-6 max-w-md text-pretty !text-[#3d3a35] max-sm:hidden">
                {t('common.organizers.hero.subtitle', 'Host challenges and hackathons. Reach the people who can solve them.')}
              </p>
              <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                <PillButton asChild size="lg" className="max-sm:h-11">
                  <Link to={SIGNUP_PARTNER}>{t('common.organizers.hero.cta', 'Host a challenge')}</Link>
                </PillButton>
                <PillButton asChild size="lg" variant="outline" className="max-sm:h-11 !border-[#131619] !text-[#131619] hover:!bg-[#131619]/[0.06]">
                  <a href="#process">{t('common.organizers.hero.secondary', 'See how it works')}</a>
                </PillButton>
              </div>
            </div>

            <DriftGroup className="relative order-first mt-12 pb-24 sm:mt-0 sm:pb-32 lg:order-none lg:pb-0">
              {/* Three scene cards in front of the brief. They may cover its text on purpose; the top-left stays clear. */}
              <SceneTile scene="energy" className="absolute -top-16 -right-1 z-20 size-32 rotate-6 sm:-top-14 sm:right-4 sm:size-40 lg:-right-[100px] lg:-top-[118px] lg:size-48" tilt={6} order={0} depth={10} />
              <SceneTile scene="logistics" className="absolute bottom-0 -left-1 z-20 size-32 rotate-6 sm:bottom-0 sm:left-4 sm:size-36 lg:-bottom-[110px] lg:-left-[110px] lg:size-56" tilt={6} order={1} depth={14} />
              <SceneTile scene="farming" className="absolute bottom-0 -right-1 z-20 size-32 -rotate-6 sm:bottom-0 sm:right-4 sm:size-36 lg:-bottom-[110px] lg:-right-[90px] lg:size-56" tilt={-6} order={2} depth={14} />
              <MockCard className="relative rounded-card p-5 max-sm:pb-16 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <MonoLabel>{t('common.site.organizers.mock.briefLabel', 'Challenge brief')}</MonoLabel>
                <StatusTag tone="success" className="max-sm:hidden">{t('common.site.organizers.mock.statusOpen', 'Open')}</StatusTag>
              </div>
              <p className="site-h4 mt-3 pr-28 sm:mt-5 sm:pr-0">{t('common.site.organizers.mock.briefTitle', 'Organization Challenge Title')}</p>
              <p className="mt-2 hidden text-sm leading-6 text-site-body sm:block">
                {t('common.site.organizers.mock.briefBody', 'The problem you want solved, in a few plain sentences.')}
              </p>
              {/* Phones: the timeline and count are hidden so the whole hero fits on one screen. */}
              <div className="mt-5 hidden divide-y divide-site-hairline border-y border-site-hairline sm:block">
                <MockRow label={t('common.site.organizers.mock.rowRegistration', 'Registration opens')} value={t('common.site.organizers.mock.week1', 'Week 1')} />
                <MockRow label={t('common.site.organizers.mock.rowDeadline', 'Submissions close')} value={t('common.site.organizers.mock.week6', 'Week 6')} />
                <MockRow label={t('common.site.organizers.mock.rowResults', 'Results released')} value={t('common.site.organizers.mock.week8', 'Week 8')} />
              </div>
              <div className="mt-5 hidden items-end justify-between gap-4 sm:flex">
                <div>
                  <p className="text-4xl font-semibold leading-none tracking-tight tabular-nums">24</p>
                  <MonoLabel as="p" className="mt-2">{t('common.site.organizers.mock.submissions', 'Submissions')}</MonoLabel>
                </div>
                <StatusTag>{example}</StatusTag>
              </div>
            </MockCard>
            </DriftGroup>
          </div>
        </Panel>
      </div>

      {/* Feature container */}
      <Section id="process" width="wide" className="scroll-mt-20">
        <div className="rounded-panel border border-site-hairline bg-site-card px-5 py-16 shadow-site sm:px-10 md:py-24 lg:px-16">
          <div className="mx-auto max-w-[1152px]">
            <div className="mx-auto max-w-3xl text-center">
              <Heading level={2}>{t('common.organizers.steps.title1', 'From brief to winners')}</Heading>
              <Lede className="mx-auto mt-6 max-w-2xl">
                {t('common.site.organizers.features.lede', 'Solve a real problem, find talent, engage developers, drive social impact or build skills. It all starts with one brief.')}
              </Lede>
            </div>

            <div className="mt-16 space-y-8 md:mt-24 md:space-y-28">
              <FeatureRow
                step="01"
                gradient="sunrise"
                name={t('common.site.organizers.brief.name', 'Brief it')}
                body={t('common.site.organizers.brief.body', 'Write the brief and set the timeline, evaluation criteria, judges, prizes and team rules. Check the preview, then publish.')}
                items={[
                  t('common.site.organizers.brief.item1', 'Requirements, resources, FAQ and terms'),
                  t('common.site.organizers.brief.item2', 'Solo entries or teams with a size limit'),
                  t('common.site.organizers.brief.item3', 'Preview before you publish'),
                ]}
              >
                <MockCard className="rounded-tl-[20px] border-b-0 border-r-0 p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 text-base font-semibold sm:text-lg">{t('common.site.organizers.mock.newChallenge', 'New challenge')}</p>
                    <StatusTag>{t('common.site.organizers.mock.draft', 'Draft')}</StatusTag>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <MonoLabel as="p">{t('common.site.organizers.mock.fieldTitle', 'Title')}</MonoLabel>
                      <div className="mt-2 rounded-field border border-site-hairline px-3.5 py-2.5 text-sm">
                        {t('common.site.organizers.mock.briefTitle', 'Organization Challenge Title')}
                      </div>
                    </div>
                    <div>
                      <MonoLabel as="p">{t('common.site.organizers.mock.fieldTeam', 'Team size')}</MonoLabel>
                      <div className="mt-2 rounded-field border border-site-hairline px-3.5 py-2.5 text-sm tabular-nums">
                        {t('common.site.organizers.mock.teamValue', 'Up to 4 people')}
                      </div>
                    </div>
                    <div>
                      <MonoLabel as="p">{t('common.site.organizers.mock.fieldDeadline', 'Deadline')}</MonoLabel>
                      <div className="mt-2 rounded-field border border-site-hairline px-3.5 py-2.5 text-sm tabular-nums">
                        {t('common.site.organizers.mock.week6', 'Week 6')}
                      </div>
                    </div>
                  </div>
                  <MonoLabel as="p" className="mt-6">{t('common.site.organizers.mock.fieldPrizes', 'Prizes')}</MonoLabel>
                  <div className="mt-1 divide-y divide-site-hairline">
                    <MockRow label={t('common.site.organizers.mock.first', 'First place')} value={<span className="inline-block h-2 w-20 rounded-full bg-site-ink/15" />} />
                    <MockRow label={t('common.site.organizers.mock.second', 'Second place')} value={<span className="inline-block h-2 w-14 rounded-full bg-site-ink/15" />} />
                    <MockRow label={t('common.site.organizers.mock.third', 'Third place')} value={<span className="inline-block h-2 w-10 rounded-full bg-site-ink/15" />} />
                  </div>
                </MockCard>
              </FeatureRow>

              <FeatureRow
                flip
                step="02"
                gradient="meadow"
                name={t('common.site.organizers.run.name', 'Run it')}
                body={t('common.site.organizers.run.body', 'Publish to everyone, share a link, or invite people by email. Then follow registrations and submissions as they come in.')}
                items={[
                  t('common.site.organizers.run.item1', 'Public, unlisted or invite-only'),
                  t('common.site.organizers.run.item2', 'Every submission in one place'),
                  t('common.site.organizers.run.item3', 'Analytics across your challenges'),
                ]}
              >
                <MockCard className="rounded-tl-[20px] border-b-0 border-r-0 p-5 sm:p-7">
                  <MonoLabel as="p">{t('common.site.organizers.mock.visibility', 'Visibility')}</MonoLabel>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {[
                      { icon: Globe, label: t('common.site.organizers.mock.public', 'Public'), on: true },
                      { icon: Link2, label: t('common.site.organizers.mock.unlisted', 'Unlisted'), on: false },
                      { icon: Lock, label: t('common.site.organizers.mock.private', 'Private'), on: false },
                    ].map((v) => (
                      <div
                        key={v.label}
                        className={cn(
                          'flex items-center gap-2 rounded-field border px-3 py-2.5 text-sm font-medium',
                          v.on ? 'border-site-ink text-site-ink' : 'border-site-hairline text-site-body',
                        )}
                      >
                        <v.icon className="size-4 shrink-0" />
                        <span className="min-w-0 truncate">{v.label}</span>
                        {v.on && <Check className="ml-auto size-4 shrink-0" />}
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 flex items-center justify-between gap-3">
                    <p className="min-w-0 text-base font-semibold sm:text-lg">{t('common.site.organizers.mock.submissions', 'Submissions')}</p>
                    <StatusTag>{example}</StatusTag>
                  </div>
                  <div className="mt-2 divide-y divide-site-hairline">
                    {[
                      { name: t('common.site.organizers.mock.teamA', 'Team A'), tag: t('common.site.organizers.mock.submitted', 'Submitted'), tone: 'success' as const },
                      { name: t('common.site.organizers.mock.teamB', 'Team B'), tag: t('common.site.organizers.mock.submitted', 'Submitted'), tone: 'success' as const },
                      { name: t('common.site.organizers.mock.solo', 'Solo entry'), tag: t('common.site.organizers.mock.draft', 'Draft'), tone: 'neutral' as const },
                    ].map((s) => (
                      <div key={s.name} className="flex items-center gap-3 py-3.5">
                        <span className="hidden size-8 shrink-0 rounded-full bg-site-sunken min-[360px]:block" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{s.name}</p>
                          <p className="hidden truncate text-xs text-site-body sm:block">{t('common.site.organizers.mock.projectLine', 'Project, demo and links')}</p>
                        </div>
                        <StatusTag tone={s.tone}>{s.tag}</StatusTag>
                      </div>
                    ))}
                  </div>
                </MockCard>
              </FeatureRow>

              <FeatureRow
                step="03"
                gradient="ocean"
                name={t('common.site.organizers.judge.name', 'Judge it')}
                body={t('common.site.organizers.judge.text', "Give each submission a score out of 100 and written feedback, then release the results when you are ready. Prizes go to the winners' GenLink wallets.")}
                items={[
                  t('common.site.organizers.judge.scoreItem', 'A score and written feedback for each entry'),
                  t('common.site.organizers.judge.item2', 'Results released on your call'),
                  t('common.site.organizers.judge.item3', 'First, second, third and special awards'),
                ]}
              >
                <MockCard className="rounded-tl-[20px] border-b-0 border-r-0 p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 text-base font-semibold sm:text-lg">{t('common.site.organizers.mock.review', 'Review')}</p>
                    <StatusTag>{example}</StatusTag>
                  </div>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="size-10 shrink-0 rounded-full bg-site-sunken" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t('common.site.organizers.mock.teamA', 'Team A')}</p>
                      <p className="truncate text-xs text-site-body">{t('common.site.organizers.mock.projectLine', 'Project, demo and links')}</p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-end justify-between gap-4">
                    <MonoLabel as="p">{t('common.site.organizers.mock.score', 'Score')}</MonoLabel>
                    <p className="text-4xl font-semibold leading-none tracking-tight tabular-nums">
                      86<span className="text-base font-medium tracking-normal text-site-body">/100</span>
                    </p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-site-sunken">
                    <div className="h-full w-[86%] rounded-full bg-site-ink" />
                  </div>
                  <MonoLabel as="p" className="mt-6">{t('common.site.organizers.mock.feedback', 'Feedback')}</MonoLabel>
                  <div className="mt-2 rounded-field border border-site-hairline px-3.5 py-2.5 text-sm leading-6 text-site-body">
                    {t('common.site.organizers.mock.feedbackBody', 'Your notes for the team, measured against the criteria in your brief.')}
                  </div>
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-site-hairline py-5">
                    <p className="text-sm text-site-body">{t('common.site.organizers.mock.resultsHint', 'Results stay hidden until you release them.')}</p>
                    <span className="inline-flex h-9 items-center rounded-full bg-site-accent px-4 text-sm font-medium text-site-on-accent">
                      {t('common.site.organizers.mock.release', 'Release results')}
                    </span>
                  </div>
                </MockCard>
              </FeatureRow>
            </div>
          </div>
        </div>
      </Section>

      {/* Statement */}
      <Section>
          <p className="mx-auto max-w-5xl text-center text-[clamp(1.75rem,1.1rem+2.6vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-site-body/70 text-balance">
            {t('common.site.organizers.statement.lead', 'A good challenge turns one hard problem into many working prototypes,')}{' '}
            <span className="text-site-ink">{t('common.site.organizers.statement.tail', 'and shows you who can build them.')}</span>
          </p>
      </Section>

      {/* FAQ */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Heading level={2} className="!text-[clamp(2rem,1.4rem+2.6vw,3.25rem)]">
              {t('common.site.organizers.faq.title', 'Questions from organizations')}
            </Heading>
          </div>
          <SiteFAQ className="lg:col-span-8" items={faqs} />
        </div>
      </Section>

      {/* Closing call to action */}
      <Section className="pb-16 md:pb-24">
        <SiteCard className="px-6 py-16 text-center md:py-24">
          <Heading level={2} className="mx-auto max-w-3xl">
            {t('common.site.organizers.cta.title', 'Launch your first challenge')}
          </Heading>
          <Lede className="mx-auto mt-6 max-w-xl">
            {t('common.organizers.cta.subtitle', 'Create your organization account and start drafting today.')}
          </Lede>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <PillButton asChild size="lg">
              <Link to={SIGNUP_PARTNER}>{t('common.organizers.hero.cta', 'Host a challenge')}</Link>
            </PillButton>
            <PillButton asChild size="lg" variant="outline">
              <Link to="/help">{t('common.organizers.cta.help', 'Ask us a question')}</Link>
            </PillButton>
          </div>
        </SiteCard>
      </Section>
    </SitePage>
  );
};

export default Organizers;
