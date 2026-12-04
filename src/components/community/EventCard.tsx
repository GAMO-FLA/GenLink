import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { MonoLabel, SiteCard, StatusTag, pillButtonVariants } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { cardClass, coverLink, startAtTop } from './BrowseControls';

interface EventCardProps {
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
  imageUrl?: string;
  /** Event page; the whole card links to it. */
  href?: string;
  index?: number;
}

/** Month over a large day numeral. Falls back to a calendar mark when the date cannot be read. */
export const DateBlock = ({ date, className }: { date: string; className?: string }) => {
  const parsed = new Date(date);
  const valid = !Number.isNaN(parsed.getTime());
  return (
    <div
      className={cn('flex size-16 shrink-0 flex-col items-center justify-center rounded-field border border-site-hairline bg-site-sunken', className)}
      aria-hidden="true"
    >
      {valid ? (
        <>
          <span className="site-mono text-[11px] text-site-body">{parsed.toLocaleDateString('en-US', { month: 'short' })}</span>
          <span className="text-2xl font-semibold leading-none tracking-[-0.03em] tabular-nums text-site-ink">{parsed.getDate()}</span>
        </>
      ) : (
        <Calendar className="size-5 text-site-body" />
      )}
    </div>
  );
};

/** In-person, online or hybrid, as a status tag. */
export const EventTypeTag = ({ type, className }: { type: EventCardProps['type']; className?: string }) => {
  const { t } = useI18n();
  const label =
    type === 'In-Person' ? t('common.events.inPerson', 'In-Person')
    : type === 'Online' ? t('common.events.online', 'Online')
    : type === 'Hybrid' ? t('common.events.hybrid', 'Hybrid')
    : type;
  return (
    <StatusTag tone={type === 'Online' ? 'success' : type === 'Hybrid' ? 'warning' : 'neutral'} className={className}>
      {label}
    </StatusTag>
  );
};

export const EventCard = ({
  title,
  description,
  date,
  time,
  location,
  type,
  attendees,
  maxAttendees,
  category,
  imageUrl,
  href,
}: EventCardProps) => {
  const { t } = useI18n();
  // Same display format as the list row; an unreadable date is shown as stored.
  const parsed = new Date(date);
  const formattedDate = Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <SiteCard as="article" padded={false} interactive className={cn(cardClass, 'overflow-hidden')}>
      {imageUrl && (
        <div className="relative -mx-6 -mt-6 mb-6 aspect-[16/9] bg-site-sunken">
          <img src={imageUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </div>
      )}

      <div className="flex items-start gap-4">
        <DateBlock date={date} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <EventTypeTag type={type} />
            {category && <StatusTag className="block max-w-full truncate">{category}</StatusTag>}
          </div>
          <h3 className="mt-3 line-clamp-2 break-words text-xl font-semibold leading-tight tracking-[-0.02em] text-site-ink">
            <Link to={href ?? '#'} onClick={startAtTop} className={coverLink}>
              {title}
            </Link>
          </h3>
        </div>
      </div>

      {description && <p className="mt-4 line-clamp-2 break-words text-site-body">{description}</p>}

      <dl className="mt-5 space-y-1.5 text-sm">
        <div className="flex gap-3">
          <MonoLabel as="dt" className="w-14 shrink-0 pt-0.5">{t('common.site.community.eventWhen', 'When')}</MonoLabel>
          <dd className="min-w-0 break-words tabular-nums text-site-ink">
            {formattedDate} · {time}
          </dd>
        </div>
        <div className="flex gap-3">
          <MonoLabel as="dt" className="w-14 shrink-0 pt-0.5">{t('common.site.community.eventWhere', 'Where')}</MonoLabel>
          <dd className="min-w-0 truncate text-site-ink">{type === 'Online' ? t('common.events.online', 'Online') : location}</dd>
        </div>
        <div className="flex gap-3">
          <MonoLabel as="dt" className="w-14 shrink-0 pt-0.5">{t('common.site.community.eventGoing', 'Going')}</MonoLabel>
          <dd className="min-w-0 tabular-nums text-site-ink">
            {attendees}
            {maxAttendees ? ` / ${maxAttendees}` : ''}
          </dd>
        </div>
      </dl>

      {/* The card's link already goes to the event page, where registration happens. */}
      <div className="mt-auto pt-6" aria-hidden="true">
        <span className={cn(pillButtonVariants({ variant: 'outline' }), 'w-full group-hover:bg-site-ink group-hover:text-site-canvas')}>
          {t('common.site.community.registerNow', 'Register now')}
          <ArrowRight />
        </span>
      </div>
    </SiteCard>
  );
};
