import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { MonoLabel, StatusTag } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';
import { rowLink, rowClass, startAtTop } from './BrowseControls';

interface TeamListItemProps {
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
  /** Team page; the whole row links to it. */
  href?: string;
  index?: number;
}

export const TeamListItem = ({
  name,
  challengeTitle,
  currentMembers,
  maxMembers,
  href,
}: TeamListItemProps) => {
  const { t } = useI18n();
  const hasLimit = typeof maxMembers === 'number' && maxMembers > 0;
  const isFull = hasLimit && currentMembers >= maxMembers;

  return (
    <li className={rowClass}>
      <div className="flex size-11 shrink-0 items-center justify-center rounded-field border border-site-hairline bg-site-sunken text-site-body" aria-hidden="true">
        <Users className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold text-site-ink">
          <Link to={href ?? '#'} onClick={startAtTop} className={rowLink}>
            {name}
          </Link>
        </h3>
        {challengeTitle && <p className="truncate text-sm text-site-body">{challengeTitle}</p>}
      </div>
      {hasLimit && (
        <StatusTag tone={isFull ? 'neutral' : 'success'} className="hidden shrink-0 sm:inline-flex">
          {isFull ? t('common.site.community.teamFull', 'Full') : t('common.site.community.teamOpen', 'Open')}
        </StatusTag>
      )}
      <MonoLabel className="w-20 shrink-0 text-right tabular-nums">
        {currentMembers}
        {maxMembers ? `/${maxMembers}` : ''}
        <span className="sr-only"> {t('common.site.community.members', 'members')}</span>
      </MonoLabel>
    </li>
  );
};
