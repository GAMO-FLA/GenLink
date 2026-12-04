import { useI18n } from '@/contexts/I18nContext';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { StatusTag } from '@/components/site';
import { DateBlock, EventTypeTag } from './EventCard';
import { rowClass, rowLink, startAtTop } from './BrowseControls';

interface EventListItemProps {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'In-Person' | 'Online' | 'Hybrid';
  attendees: number;
  maxAttendees?: number;
  category?: string;
  thumbnail?: string | null;
  /** Event page; the whole row links to it. */
  href?: string;
  index?: number;
}

export const EventListItem = ({
  title,
  date,
  time,
  location,
  type,
  attendees,
  maxAttendees,
  category,
  thumbnail,
  href,
}: EventListItemProps) => {
  const { t } = useI18n();
  const eventDate = new Date(date);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <li className={rowClass}>
      <DateBlock date={date} className="size-14" />
      {thumbnail && thumbnail.trim() && (
        <div className="hidden size-14 shrink-0 overflow-hidden rounded-field bg-site-sunken sm:block">
          <img src={thumbnail} alt="" loading="lazy" className="size-full object-cover" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 break-words text-base font-semibold text-site-ink">
          <Link to={href ?? '#'} onClick={startAtTop} className={rowLink}>
            {title}
          </Link>
        </h3>
        <p className="mt-0.5 flex flex-wrap gap-x-2 text-sm tabular-nums text-site-body">
          <span>{formattedDate}</span>
          <span aria-hidden="true">·</span>
          <span>{time}</span>
          <span aria-hidden="true">·</span>
          <span className="min-w-0 max-w-full truncate">{type === 'Online' ? t('common.events.online', 'Online') : location}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            {attendees}{maxAttendees ? `/${maxAttendees}` : ''}
          </span>
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5 md:hidden">
          <EventTypeTag type={type} />
          {category && <StatusTag className="block max-w-full truncate">{category}</StatusTag>}
        </div>
      </div>
      <div className="hidden shrink-0 items-center gap-1.5 md:flex">
        {category && <StatusTag className="block max-w-[10rem] truncate">{category}</StatusTag>}
        <EventTypeTag type={type} />
      </div>
    </li>
  );
};
