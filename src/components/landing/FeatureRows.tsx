import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageSquare } from 'lucide-react';
import {
  HairlineList,
  Heading,
  MonoLabel,
  Panel,
  PillButton,
  Section,
  StatusTag,
  type PanelGradient,
} from '@/components/site';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';

/**
 * White card that stands in for product UI inside a gradient panel. Illustrative, so hidden from assistive tech.
 * Big and cropped: it runs flush to the panel's right and bottom edges, as if the product continues past the frame.
 */
function Mock({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'w-full rounded-tl-[20px] border border-b-0 border-r-0 border-site-hairline bg-site-card p-5 text-left text-site-ink shadow-site-lg sm:p-7',
        className,
      )}
    >
      {children}
    </div>
  );
}

function ChallengeMock() {
  const { t } = useI18n();
  const facts = [
    [t('common.site.home.mockDeadlineLabel', 'Closes in'), t('common.site.home.mockDeadlineValue', '12 days')],
    [t('common.site.home.mockEntryLabel', 'Entry'), t('common.site.home.mockEntryValue', 'Solo or team')],
    [t('common.site.home.mockTeamSizeLabel', 'Team size'), t('common.site.home.mockTeamSizeValue', 'Up to 4')],
  ];
  const tags = [
    t('common.site.home.mockTagOne', 'AgriTech'),
    t('common.site.home.mockTagTwo', 'Hardware'),
    t('common.site.home.mockTagThree', 'Data'),
  ];
  return (
    <Mock>
      <div className="flex items-center justify-between gap-3">
        <StatusTag tone="success">
          <span className="size-1.5 rounded-full bg-site-success" />
          {t('common.site.home.mockOpen', 'Open')}
        </StatusTag>
        <MonoLabel>{t('common.site.home.mockExample', 'Example')}</MonoLabel>
      </div>
      <p className="site-h4 mt-5">{t('common.site.home.mockChallengeTitle', 'Smart irrigation challenge')}</p>
      <p className="mt-2 text-sm leading-6 text-site-body text-pretty">
        {t('common.site.home.mockChallengeDesc', 'Design a low-cost way for small farms to plan their watering.')}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className="rounded-full border border-site-hairline px-2.5 py-1 text-xs font-medium text-site-body">
            {tag}
          </span>
        ))}
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-site-hairline pt-5">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <MonoLabel as="dt" className="text-[10px] sm:text-[11px]">
              {label}
            </MonoLabel>
            <dd className="mt-1.5 text-sm font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <span className="mt-6 flex h-10 items-center justify-center rounded-full bg-site-accent text-[15px] font-medium text-site-on-accent">
        {t('common.site.home.mockJoin', 'Join challenge')}
      </span>
    </Mock>
  );
}

function RosterMock() {
  const { t } = useI18n();
  const member = t('common.site.home.mockMember', 'Member');
  const rows = [
    {
      initial: 'A',
      name: t('common.site.home.mockYou', 'You'),
      skill: t('common.site.home.mockSkillOne', 'Backend'),
      role: t('common.site.home.mockOwner', 'Owner'),
      tone: 'accent' as const,
      avatar: 'linear-gradient(135deg, #ffd23f, #6aa0ff)',
    },
    {
      initial: 'B',
      name: t('common.site.home.mockTeammate', 'Teammate'),
      skill: t('common.site.home.mockSkillTwo', 'Product design'),
      role: member,
      tone: 'neutral' as const,
      avatar: 'linear-gradient(135deg, #19e0c7, #2f7bff)',
    },
    {
      initial: 'C',
      name: t('common.site.home.mockTeammate', 'Teammate'),
      skill: t('common.site.home.mockSkillThree', 'Data science'),
      role: member,
      tone: 'neutral' as const,
      avatar: 'linear-gradient(135deg, #f6e56b, #2fc98f)',
    },
  ];
  return (
    <Mock>
      <div className="flex items-center justify-between gap-3">
        <MonoLabel>{t('common.site.home.mockTeamLabel', 'Team')}</MonoLabel>
        <StatusTag className="tabular-nums">{t('common.site.home.mockTeamCount', '3 of 4')}</StatusTag>
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight">{t('common.site.home.mockTeamName', 'Build your team')}</p>
      <ul className="mt-5 divide-y divide-site-hairline border-y border-site-hairline">
        {rows.map((row) => (
          <li key={row.initial} className="flex items-center gap-3 py-3">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-[#131619]"
              style={{ background: row.avatar }}
            >
              {row.initial}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{row.name}</span>
              <span className="block truncate text-xs text-site-body">{row.skill}</span>
            </span>
            <StatusTag tone={row.tone}>{row.role}</StatusTag>
          </li>
        ))}
        <li className="flex items-center gap-3 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed border-site-ink/30 text-sm text-site-body">
            +
          </span>
          <span className="min-w-0 flex-1 text-sm text-site-body">{t('common.site.home.mockInviteSent', 'Invite sent')}</span>
          <StatusTag tone="warning">{t('common.site.home.mockPending', 'Pending')}</StatusTag>
        </li>
      </ul>
      <div className="mt-4 flex items-center gap-3 rounded-field bg-site-sunken px-3.5 py-3">
        <MessageSquare className="size-4 shrink-0 text-site-body" />
        <span className="min-w-0 flex-1 truncate text-sm text-site-body">
          {t('common.site.home.mockChatLine', 'Team chat: demo is uploaded')}
        </span>
      </div>
    </Mock>
  );
}

function SubmissionMock() {
  const { t } = useI18n();
  const items = [
    [t('common.site.home.mockCheckOne', 'Project description'), t('common.site.home.mockCheckOneNote', 'Problem, approach, result')],
    [t('common.site.home.mockCheckTwo', 'Demo link'), t('common.site.home.mockCheckTwoNote', 'Video or live preview')],
    [t('common.site.home.mockCheckThree', 'Source code'), t('common.site.home.mockCheckThreeNote', 'Repository link')],
  ];
  return (
    <Mock>
      <div className="flex items-center justify-between gap-3">
        <MonoLabel>{t('common.site.home.mockSubmissionLabel', 'Submission')}</MonoLabel>
        <StatusTag tone="success">
          <Check className="size-3" strokeWidth={3} />
          {t('common.site.home.mockSubmitted', 'Submitted')}
        </StatusTag>
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight">{t('common.site.home.mockProjectName', 'Build your project')}</p>
      <ul className="mt-5 space-y-2.5">
        {items.map(([title, note]) => (
          <li key={title} className="flex items-center gap-3 rounded-field border border-site-hairline px-3.5 py-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-site-success/10 text-site-success">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{title}</span>
              <span className="block truncate text-xs text-site-body">{note}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-field bg-site-sunken px-3.5 py-3">
        <MonoLabel>{t('common.site.home.mockNextLabel', 'Next')}</MonoLabel>
        <span className="min-w-0 truncate text-sm font-medium">{t('common.site.home.mockNextValue', 'Judging')}</span>
      </div>
    </Mock>
  );
}

interface Row {
  name: string;
  body: string;
  items: string[];
  gradient: PanelGradient;
  mock: ReactNode;
}

/** The big white container: a centred heading, then the three "Join it / Build it / Ship it" rows. */
export function FeatureRows() {
  const { t } = useI18n();

  const rows: Row[] = [
    {
      name: t('common.site.home.joinTitle', 'Join it'),
      body: t(
        'common.site.home.joinBody',
        'Organizations publish challenges with a brief, a timeline, judging criteria and prizes. Pick one and enter on your own or with a team.',
      ),
      items: [
        t('common.site.home.joinItem1', 'Free for participants'),
        t('common.site.home.joinItem2', 'Solo or team entry'),
        t('common.site.home.joinItem3', 'Criteria and prizes shown up front'),
      ],
      gradient: 'sunrise',
      mock: <ChallengeMock />,
    },
    {
      name: t('common.site.home.buildTitle', 'Build it'),
      body: t(
        'common.site.home.buildBodyChat',
        'Create a team, invite people who have the skills you need, and keep the conversation in your team chat.',
      ),
      items: [
        t('common.site.home.buildItem1', 'Find teammates in the community'),
        t('common.site.home.buildItem2', 'A chat for every team'),
        t('common.site.home.buildItem3', 'A shared wallet for team prizes'),
      ],
      gradient: 'ocean',
      mock: <RosterMock />,
    },
    {
      name: t('common.site.home.shipTitle', 'Ship it'),
      body: t(
        'common.site.home.shipBody',
        'Submit your project, demo and code before the deadline. Judges score every entry, and prizes are credited to the winners’ wallets.',
      ),
      items: [
        t('common.site.home.shipItemPage', 'A project page you can share'),
        t('common.site.home.shipItem2', 'Scores from the organizer’s judges'),
        t('common.site.home.shipItem3', 'Prizes paid to your GenLink wallet'),
      ],
      gradient: 'meadow',
      mock: <SubmissionMock />,
    },
  ];

  return (
    <Section id="how-it-works" width="wide">
      <Panel className="px-3 py-14 min-[380px]:px-4 sm:px-8 md:px-12 md:py-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Heading level={2}>{t('common.site.home.featuresTitle', 'From first brief to final prize')}</Heading>
          <PillButton asChild className="mt-8">
            <Link to="/signup">{t('common.site.home.featuresCta', 'Sign up')}</Link>
          </PillButton>
        </div>

        <div className="mx-auto mt-14 max-w-[1184px] space-y-8 md:mt-24 md:space-y-24">
          {rows.map((row, index) => (
            <div key={row.name} className="max-lg:rounded-[28px] max-lg:bg-site-canvas max-lg:p-2.5 max-lg:pb-7">
              <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-16">
                <Panel
                  gradient={row.gradient}
                  className={cn('!rounded-card pl-5 pt-5 sm:pl-10 sm:pt-10 lg:col-span-8 lg:pl-12 lg:pt-12', index % 2 === 0 && 'lg:order-2')}
                >
                  {row.mock}
                </Panel>
                <div className="px-3 lg:col-span-4 lg:px-0">
                  <MonoLabel className="tabular-nums">{String(index + 1).padStart(2, '0')}</MonoLabel>
                  <Heading level={3} className="mt-4">
                    {row.name}
                  </Heading>
                  <p className="site-lede mt-4 max-w-[30rem]">{row.body}</p>
                  <HairlineList items={row.items} className="mt-8 max-w-[30rem] border-b" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </Section>
  );
}
