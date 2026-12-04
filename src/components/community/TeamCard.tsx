import { Link } from 'react-router-dom';
import { MonoLabel, SiteCard, StatusTag } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { cardClass, coverLink, startAtTop } from './BrowseControls';

interface TeamCardProps {
  id: string;
  name: string;
  description?: string;
  challengeTitle?: string;
  currentMembers: number;
  maxMembers: number;
  visibility: 'public' | 'invite-only';
  tags?: string[];
  createdAt?: Date;
  hasSubmitted?: boolean;
  /** Team page; the whole card links to it. */
  href?: string;
  index?: number;
}

/** One dot per seat (up to eight), filled for seats taken, with the count beside it. */
export const MemberStack = ({ currentMembers, maxMembers, className }: { currentMembers: number; maxMembers: number; className?: string }) => {
  const { t } = useI18n();
  const seats = Math.min(Math.max(maxMembers || currentMembers || 1, 1), 8);
  const filled = maxMembers > 8 ? Math.round((currentMembers / maxMembers) * 8) : currentMembers;
  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      <div className="flex -space-x-1.5" aria-hidden="true">
        {Array.from({ length: seats }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'size-6 rounded-full border-2 border-site-card',
              i < filled ? 'bg-site-ink' : 'bg-site-sunken ring-1 ring-inset ring-site-hairline',
            )}
          />
        ))}
      </div>
      <span className="whitespace-nowrap text-sm font-medium tabular-nums text-site-ink">
        {currentMembers}
        {maxMembers ? `/${maxMembers}` : ''}{' '}
        <span className="font-normal text-site-body">{t('common.site.community.members', 'members')}</span>
      </span>
    </div>
  );
};

export const TeamCard = ({
  name,
  description,
  challengeTitle,
  currentMembers,
  maxMembers,
  visibility,
  tags = [],
  createdAt,
  hasSubmitted,
  href,
}: TeamCardProps) => {
  const { t } = useI18n();
  // Same rule the team dashboard and the "Open to join" filter use; no tag without a seat limit.
  const hasLimit = typeof maxMembers === 'number' && maxMembers > 0;
  const isFull = hasLimit && currentMembers >= maxMembers;
  const hasTags = hasLimit || visibility === 'invite-only' || !!hasSubmitted;

  return (
    <SiteCard as="article" padded={false} interactive className={cardClass}>
      <div className={cn('flex min-h-6 flex-wrap items-center gap-1.5', !hasTags && 'hidden')}>
        {hasLimit && (
          <StatusTag tone={isFull ? 'neutral' : 'success'}>
            {isFull ? t('common.site.community.teamFull', 'Full') : t('common.site.community.teamOpen', 'Open')}
          </StatusTag>
        )}
        {visibility === 'invite-only' && <StatusTag>{t('common.site.community.inviteOnly', 'Invite only')}</StatusTag>}
        {hasSubmitted && <StatusTag tone="accent">{t('common.site.community.submitted', 'Submitted')}</StatusTag>}
      </div>

      <h3 className={cn(hasTags && 'mt-5', 'line-clamp-1 break-words text-xl font-semibold leading-tight tracking-[-0.02em] text-site-ink')}>
        <Link to={href ?? '#'} onClick={startAtTop} className={coverLink}>
          {name}
        </Link>
      </h3>
      {challengeTitle && <MonoLabel as="p" className="mt-2 truncate">{challengeTitle}</MonoLabel>}
      {description && <p className="mt-3 line-clamp-1 break-words text-site-body">{description}</p>}

      {tags && tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag, idx) => (
            <li key={idx} className="min-w-0 max-w-full">
              <StatusTag className="block max-w-full truncate">{tag}</StatusTag>
            </li>
          ))}
          {tags.length > 3 && (
            <li>
              <StatusTag className="tabular-nums">+{tags.length - 3}</StatusTag>
            </li>
          )}
        </ul>
      )}

      <div className="mt-auto pt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-site-hairline pt-4">
          <MemberStack currentMembers={currentMembers} maxMembers={maxMembers} />
          {createdAt && (
            <MonoLabel className="tabular-nums">{new Date(createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</MonoLabel>
          )}
        </div>
      </div>
    </SiteCard>
  );
};
