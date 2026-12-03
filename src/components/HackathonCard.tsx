import * as React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { Heading, MonoLabel, PillButton, Section, SiteCard, SkeletonGrid, StatusTag } from '@/components/site';

/*
 * Shared pieces of the landing page's live-data blocks (open challenges, submitted projects,
 * latest winners), kept here so the three blocks stay one visual family.
 */

interface LiveBlockProps {
  title: string;
  /** Where the "View all" pill goes; omit when there is no list page for the block. */
  viewAllTo?: string;
  /** Full accessible name of the pill, e.g. "View all challenges". */
  viewAllLabel?: string;
  loading?: boolean;
  /** The loading grid shows image placeholders when the real cards carry an image. */
  media?: boolean;
  children: React.ReactNode;
}

/** A left-aligned heading with a "View all" pill, over a three-column grid of cards. */
export function LiveBlock({ title, viewAllTo, viewAllLabel, loading = false, media = false, children }: LiveBlockProps) {
  const { t } = useI18n();
  return (
    <Section>
      <div className="mb-6 flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-3 md:mb-8">
        <Heading level={3} className="min-w-0">
          {title}
        </Heading>
        {viewAllTo && (
          <PillButton asChild variant="outline" className="shrink-0">
            <Link to={viewAllTo} aria-label={viewAllLabel}>
              {t('common.site.live.viewAll', 'View all')}
            </Link>
          </PillButton>
        )}
      </div>
      {loading ? (
        <SkeletonGrid count={3} columns={3} lines={2} media={media} />
      ) : (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{children}</ul>
      )}
    </Section>
  );
}

const FALLBACK_GRADIENTS = ['sunrise', 'meadow', 'ocean', 'blossom'] as const;

/** Stable pick, so a record keeps its colour between renders and visits. */
function pickGradient(seed: string) {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum = (sum + seed.charCodeAt(i)) % 997;
  return FALLBACK_GRADIENTS[sum % FALLBACK_GRADIENTS.length];
}

interface CardMediaProps {
  src?: string | null;
  /** Decides the colour and the initial of the tile shown when there is no usable image. */
  seed: string;
}

/** 16:9 image area. A missing or broken image becomes a grainy gradient tile of the same size. */
export function CardMedia({ src, seed }: CardMediaProps) {
  const [failed, setFailed] = React.useState(false);
  const usable = !!src && src !== '/placeholder.svg' && !failed;
  const initial = seed.trim().charAt(0).toUpperCase();
  return (
    <div className="relative aspect-[16/9] shrink-0 overflow-hidden rounded-field bg-site-sunken">
      {usable ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div className={cn('flex size-full items-center justify-center site-grain', `site-gradient-${pickGradient(seed)}`)} aria-hidden="true">
          {initial && (
            <span className="flex size-14 items-center justify-center rounded-field bg-[#fff] text-2xl font-semibold text-[#131619] shadow-site">
              {initial}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export interface CardFact {
  label: string;
  value: React.ReactNode;
}

/** One or two key facts: mono label over a tabular value, pinned to the foot of the card. */
export function CardFacts({ facts }: { facts: CardFact[] }) {
  if (facts.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 gap-4 border-t border-site-hairline pt-4">
      {facts.map((fact) => (
        <div key={fact.label} className="min-w-0">
          <MonoLabel as="dt" className="block truncate text-[11px]">
            {fact.label}
          </MonoLabel>
          <dd className="mt-1 truncate text-[15px] font-medium tabular-nums text-site-ink">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Card shell shared by the three blocks: the whole card is one link. */
export function LiveCard({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li className="min-w-0">
      <Link to={to} className="group block h-full rounded-card">
        <SiteCard padded={false} interactive className="!flex h-full min-w-0 flex-col p-4 sm:p-5">
          {children}
        </SiteCard>
      </Link>
    </li>
  );
}

/** Title clamped to two lines; a long unbroken string wraps instead of widening the card. */
export function LiveCardTitle({ children }: { children: React.ReactNode }) {
  return <h4 className="site-h4 line-clamp-2 [overflow-wrap:anywhere]">{children}</h4>;
}

interface HackathonCardProps {
  challengeId: string;
  title: string;
  organizer: string;
  prize: string;
  participants: number;
  daysLeft: number | null;
  image: string;
}

export const HackathonCard = ({
  challengeId,
  title,
  organizer,
  prize,
  participants,
  daysLeft,
  image
}: HackathonCardProps) => {
  const { t } = useI18n();
  return (
    <LiveCard to={`/challenge/${challengeId}`}>
      <CardMedia src={image} seed={organizer || title} />
      <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-5 sm:px-2">
        <div className="mb-4 flex min-w-0 items-center justify-between gap-3">
          <MonoLabel className="min-w-0 truncate">{organizer}</MonoLabel>
          <StatusTag className="shrink-0 tabular-nums">
            {daysLeft === null
              ? t('common.challenges.noDeadline', 'No deadline')
              : `${daysLeft} ${t('common.challenges.daysLeft', 'days left')}`}
          </StatusTag>
        </div>
        <LiveCardTitle>{title}</LiveCardTitle>
        <div className="min-h-6 flex-1" />
        <CardFacts
          facts={[
            { label: t('common.challenges.prizePool', 'Prize Pool'), value: prize },
            { label: t('common.challenges.participants', 'Participants'), value: participants.toLocaleString() },
          ]}
        />
      </div>
    </LiveCard>
  );
};
