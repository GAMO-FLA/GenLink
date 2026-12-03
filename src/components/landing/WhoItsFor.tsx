import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Heading, MonoLabel, PillButton, PillTabs, Section } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';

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
  figure: ReactNode;
}

const FIGURE = 'absolute right-[8%] top-[9%] w-[46%] max-w-[250px]';

/** Linked nodes: one builder among many. */
function NetworkFigure() {
  return (
    <svg className={FIGURE} viewBox="0 0 200 110" fill="none" aria-hidden="true">
      <g stroke="#fff" strokeOpacity="0.85" strokeWidth="1.5" strokeLinecap="round">
        <path d="M16 78 L74 26 L132 70 L184 18" />
        <path d="M74 26 L104 100 L132 70" />
      </g>
      <g fill="#fff">
        <circle cx="16" cy="78" r="7" />
        <circle cx="74" cy="26" r="10" />
        <circle cx="132" cy="70" r="7" />
        <circle cx="184" cy="18" r="5" />
        <circle cx="104" cy="100" r="5" />
      </g>
    </svg>
  );
}

/** Three ranked columns: entries scored and placed. */
function PodiumFigure() {
  return (
    <svg className={FIGURE} viewBox="0 0 200 110" fill="none" aria-hidden="true">
      <g fill="#fff">
        <rect x="34" y="52" width="40" height="58" rx="8" fillOpacity="0.55" />
        <rect x="82" y="22" width="40" height="88" rx="8" />
        <rect x="130" y="68" width="40" height="42" rx="8" fillOpacity="0.4" />
        <circle cx="102" cy="8" r="6" />
      </g>
    </svg>
  );
}

/** Overlapping circles: people forming one team. */
function CirclesFigure() {
  return (
    <svg className={FIGURE} viewBox="0 0 200 110" fill="none" aria-hidden="true">
      <g stroke="#fff" strokeWidth="1.5">
        <circle cx="62" cy="56" r="38" fill="#fff" fillOpacity="0.35" />
        <circle cx="104" cy="56" r="38" fill="#fff" fillOpacity="0.35" />
        <circle cx="146" cy="56" r="38" fill="#fff" fillOpacity="0.35" />
      </g>
      <circle cx="104" cy="56" r="6" fill="#fff" />
    </svg>
  );
}

/** "Who it's for": pill tabs over one wide dark story card per audience. */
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
      art: 'linear-gradient(140deg, #ffd23f 0%, #c9e6f6 50%, #8b6bff 100%)',
      figure: <NetworkFigure />,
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
      figure: <PodiumFigure />,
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
      art: 'linear-gradient(140deg, #f6e56b 0%, #9be36a 48%, #2fc98f 100%)',
      figure: <CirclesFigure />,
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
        className="mt-10 grid overflow-hidden rounded-panel border border-transparent bg-[#131619] text-[#fff] dark:border-site-hairline dark:bg-site-sunken lg:grid-cols-2"
      >
        <div className="flex flex-col items-start p-7 sm:p-10 lg:min-h-[460px] lg:p-14">
          <MonoLabel className="text-[#fff]/70">{story.eyebrow}</MonoLabel>
          <Heading level={3} className="mt-5 max-w-[26ch] !text-[clamp(1.875rem,1.3rem+2.2vw,3rem)] !leading-none text-[#fff]">
            {story.title}
          </Heading>
          <p className="mt-5 max-w-[32rem] text-pretty text-[17px] leading-7 text-[#fff]/75">{story.body}</p>
          <PillButton asChild variant="white" className="mt-8 focus-visible:outline-[#fff] lg:mt-auto">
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
            {story.figure}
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
