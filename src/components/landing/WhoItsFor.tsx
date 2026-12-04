import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Heading, MonoLabel, PillButton, PillTabs, SceneMotion, Section } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';
import { BuilderScene, PodiumScene, TeamScene } from '@/components/site/SectorArt';

interface Story {
  value: string;
  label: string;
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  to: string;
  points: string[];
  art: string;
  /** Soft tint behind the copy, picked from the art so each audience has its own light colour. */
  wash: string;
  figure: ReactNode;
}

/** "Who it's for": pill tabs over one wide story card per audience, tinted to match its art. */
export function WhoItsFor() {
  const { t } = useI18n();
  const [active, setActive] = useState('participants');

  const stories: Story[] = [
    {
      value: 'participants',
      label: t('common.site.home.whoTabParticipants', 'Participants'),
      eyebrow: t('common.site.home.whoParticipantsEyebrow', 'For participants'),
      title: t('common.site.home.whoParticipantsTitle', 'Build for a real brief.'),
      body: t(
        'common.site.home.whoParticipantsBodyPage',
        'Developers, designers, students and founders take on real briefs, and each project they submit gets a page they can share.',
      ),
      cta: t('common.site.home.whoParticipantsCta', 'Sign up'),
      to: '/signup',
      points: [
        t('common.site.home.whoParticipantsPoint1', 'Join solo or with a team'),
        t('common.site.home.whoParticipantsPointProfile', 'A profile for your skills and badges'),
        t('common.site.home.whoParticipantsPoint3', 'Prizes credited to your wallet'),
      ],
      art: 'linear-gradient(140deg, #7fe3d3 0%, #c9e6f6 50%, #8b6bff 100%)',
      wash: 'radial-gradient(120% 90% at 0% 0%, #dff6f1 0%, #e6f6dc 55%, #d9f1cc 100%)',
      figure: <BuilderScene />,
    },
    {
      value: 'organizers',
      label: t('common.site.home.whoTabOrganizers', 'Organizers'),
      eyebrow: t('common.site.home.whoOrganizersEyebrow', 'For organizers'),
      title: t('common.site.home.whoOrganizersTitle', 'Put your problem in front of people who can solve it.'),
      body: t(
        'common.site.home.whoOrganizersBody',
        'Companies, governments, NGOs and universities publish a challenge, score submissions with their judges and announce winners from one dashboard.',
      ),
      cta: t('common.site.home.whoOrganizersCta', 'How hosting works'),
      to: '/organizers',
      points: [
        t('common.site.home.whoOrganizersPointVisibility', 'Public, unlisted or private challenges'),
        t('common.site.home.whoOrganizersPoint2', 'Judging and scoring in one place'),
        t('common.site.home.whoOrganizersPoint3', 'Prize distribution, with special awards'),
      ],
      art: 'linear-gradient(140deg, #19e0c7 0%, #2f7bff 55%, #b9a2ff 100%)',
      wash: 'radial-gradient(120% 90% at 0% 0%, #d6f7f1 0%, #e3edff 55%, #ece6ff 100%)',
      figure: <PodiumScene />,
    },
    {
      value: 'teams',
      label: t('common.site.home.whoTabTeams', 'Teams'),
      eyebrow: t('common.site.home.whoTeamsEyebrow', 'For teams'),
      title: t('common.site.home.whoTeamsTitle', 'Find your people, then build.'),
      body: t(
        'common.site.home.whoTeamsBodyChat',
        'Start a team, invite members from the community and talk the work through in your team chat.',
      ),
      cta: t('common.site.home.whoTeamsCta', 'Start a team'),
      to: '/signup',
      points: [
        t('common.site.home.whoTeamsPoint1', 'Invite the skills you are missing'),
        t('common.site.home.whoTeamsPoint2', 'A chat for every team'),
        t('common.site.home.whoTeamsPoint3', 'Team prizes go to a team wallet'),
      ],
      art: 'linear-gradient(140deg, #c3f0b0 0%, #9be36a 48%, #2fc98f 100%)',
      wash: 'radial-gradient(120% 90% at 0% 0%, #e6f8ee 0%, #e8f7d8 55%, #daf3e8 100%)',
      figure: <TeamScene />,
    },
  ];

  const story = stories.find((s) => s.value === active) ?? stories[0];

  return (
    <Section>
      <div className="flex flex-col items-center text-center">
        <Heading level={2}>{t('common.site.home.whoTitle', 'Built for both sides')}</Heading>
        <PillTabs
          className="mt-8"
          label={t('common.site.home.whoTabsLabel', 'Who GenLink is for')}
          tabs={stories.map((s) => ({ value: s.value, label: s.label, controls: 'who-panel' }))}
          value={active}
          onChange={setActive}
        />
      </div>

      <div
        id="who-panel"
        role="tabpanel"
        aria-label={story.label}
        className="relative isolate mt-10 grid overflow-hidden rounded-panel border border-site-hairline bg-site-card text-site-ink lg:grid-cols-2"
      >
        <div key={`wash-${story.value}`} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 animate-in fade-in duration-300 dark:opacity-[0.07]" style={{ background: story.wash }} />
        <div className="flex flex-col items-start p-7 sm:p-10 lg:min-h-[540px] lg:p-14">
          <MonoLabel>{story.eyebrow}</MonoLabel>
          <Heading level={3} className="mt-5 max-w-[26ch] !text-[clamp(1.875rem,1.3rem+2.2vw,3rem)] !leading-none">
            {story.title}
          </Heading>
          <p className="mt-5 max-w-[32rem] text-pretty text-[17px] leading-7 text-site-body">{story.body}</p>
          <PillButton asChild className="mt-8 lg:mt-auto">
            <Link to={story.to}>
              {story.cta}
              <ArrowRight aria-hidden="true" />
            </Link>
          </PillButton>
        </div>

        <div className="order-first p-3 pb-0 sm:p-4 sm:pb-0 lg:order-none lg:p-4 lg:pl-0">
          <div
            key={story.value}
            className="site-grain relative isolate flex h-full min-h-[320px] [filter:brightness(var(--site-panel-dim))] flex-col justify-end gap-2.5 overflow-hidden rounded-[20px] p-4 animate-in fade-in duration-200 sm:p-8 md:rounded-[28px]"
            style={{ background: story.art }}
          >
            {/* Illustration: stands on the point cards below it. Decorative. */}
            <div className="relative -mx-4 -mt-4 min-h-[200px] flex-1 sm:-mx-8 sm:-mt-8 sm:min-h-[230px]" aria-hidden="true">
              <SceneMotion className="absolute inset-0" key={story.value}>
                <div className="relative h-full w-full">{story.figure}</div>
              </SceneMotion>
            </div>
            {story.points.map((point, i) => (
              <div
                key={point}
                className="flex items-center gap-4 rounded-2xl bg-[#fff]/90 px-4 py-3.5 text-[#131619] shadow-[0_10px_20px_-8px_rgba(19,22,25,0.25)] sm:px-5 sm:py-4"
              >
                <span className="site-mono tabular-nums text-[#131619]/60">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[15px] font-medium leading-5 sm:text-base">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
