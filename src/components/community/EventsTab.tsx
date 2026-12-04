import { useState, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';
import { SearchBar } from './SearchBar';
import { EventListItem } from './EventListItem';
import { EventCard } from './EventCard';
import { ControlsRow, RowSkeletons, rowListClass, type BrowseView } from './BrowseControls';
import { ClearFilters, EmptyState, ErrorState, LoadMore, PillButton, SiteSelect, SkeletonGrid, siteGridColumns } from '@/components/site';
import { Calendar } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from 'sonner';

type EventType = 'All' | 'In-Person' | 'Online' | 'Hybrid';

interface Event {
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
}

// Initialize the cloud function
const getEventsFunction = httpsCallable(functions, 'events');

export const EventsTab = () => {
  const { t } = useI18n();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<EventType>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Upcoming' | 'This Week' | 'This Month'>('All');
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  // Presentational only: layout choice and whether the first page failed to load
  const [view, setView] = useState<BrowseView>('grid');
  const [loadError, setLoadError] = useState(false);

  // Debounce search query for optimization
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch events when search query or filters change
  useEffect(() => {
    fetchEvents(true);
  }, [debouncedSearch, typeFilter, categoryFilter, dateFilter]);

  const fetchEvents = async (reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
        setLoadError(false);
        setCursor(null);
      } else {
        setLoadingMore(true);
      }

      const result = await getEventsFunction({
        limit: 24,
        cursor: reset ? null : cursor,
        searchQuery: debouncedSearch,
        typeFilter: typeFilter,
        categoryFilter: categoryFilter !== 'All' ? categoryFilter : undefined,
        dateFilter: dateFilter,
      });

      const data = result.data as {
        success: boolean;
        events: Event[];
        hasMore: boolean;
        nextCursor: string | null;
      };

      if (data.success) {
        if (reset) {
          setEvents(data.events);
        } else {
          setEvents(prev => [...prev, ...data.events]);
        }
        setHasMore(data.hasMore);
        setCursor(data.nextCursor);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error(t('common.events.failedToLoadEvents', 'Failed to load events. Please try again.'));
      if (reset) setLoadError(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchEvents(false);
    }
  };

  const filtersActive = typeFilter !== 'All' || categoryFilter !== 'All' || dateFilter !== 'All';
  const clearFilters = () => {
    setTypeFilter('All');
    setCategoryFilter('All');
    setDateFilter('All');
  };
  const clearAll = () => {
    setSearchQuery('');
    clearFilters();
  };
  // Event details page
  const eventHref = (event: Event) => `/e/${event.id}`;

  return (
    <div className="space-y-8">
      <ControlsRow
        search={
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t('common.site.community.searchEvents', 'Search events')}
          />
        }
        filters={
          <>
            <SiteSelect compact label={t('common.events.type', 'Type')} value={typeFilter} onValueChange={(value) => setTypeFilter(value as EventType)}>
              <option value="All">{t('common.site.community.anyType', 'Any type')}</option>
              <option value="In-Person">{t('common.events.inPerson', 'In-Person')}</option>
              <option value="Online">{t('common.events.online', 'Online')}</option>
              <option value="Hybrid">{t('common.events.hybrid', 'Hybrid')}</option>
            </SiteSelect>
            <SiteSelect compact label={t('common.events.category', 'Category')} value={categoryFilter} onValueChange={setCategoryFilter}>
              <option value="All">{t('common.site.community.anyCategory', 'Any category')}</option>
              <option value="Workshop">{t('common.events.workshop', 'Workshop')}</option>
              <option value="Networking">{t('common.events.networking', 'Networking')}</option>
              <option value="Hackathon">{t('common.events.hackathon', 'Hackathon')}</option>
              <option value="Conference">{t('common.events.conference', 'Conference')}</option>
              <option value="Meetup">{t('common.events.meetup', 'Meetup')}</option>
            </SiteSelect>
            <SiteSelect compact
              label={t('common.events.date', 'Date')}
              value={dateFilter}
              onValueChange={(value) => setDateFilter(value as typeof dateFilter)}
              className="col-span-2 sm:col-span-1"
            >
              <option value="All">{t('common.site.community.anyTime', 'Any time')}</option>
              <option value="Upcoming">{t('common.events.upcoming', 'Upcoming')}</option>
              <option value="This Week">{t('common.site.community.thisWeek', 'This week')}</option>
              <option value="This Month">{t('common.site.community.thisMonth', 'This month')}</option>
            </SiteSelect>
            {filtersActive && (
              <ClearFilters onClick={clearFilters} className="col-span-2 justify-self-start">
                {t('common.site.community.clearFilters', 'Clear filters')}
              </ClearFilters>
            )}
          </>
        }
        count={loading || loadError ? null : events.length}
        hasMore={hasMore}
        one={t('common.site.community.eventOne', 'event')}
        many={t('common.site.community.eventMany', 'events')}
        view={view}
        onViewChange={setView}
      />

      {loading ? (
        view === 'grid' ? <SkeletonGrid count={6} columns={3} lines={3} /> : <RowSkeletons square />
      ) : loadError && events.length === 0 ? (
        <ErrorState
          title={t('common.site.community.eventsErrorTitle', 'Events did not load')}
          onRetry={() => fetchEvents(true)}
        />
      ) : events.length > 0 ? (
        <>
          {view === 'grid' ? (
            <div className={`grid gap-6 ${siteGridColumns[3]}`}>
              {events.map((event, index) => (
                <EventCard
                  key={event.id}
                  id={event.id}
                  title={event.title}
                  description={event.description}
                  date={event.date}
                  time={event.time}
                  location={event.location}
                  type={event.type}
                  attendees={event.attendees}
                  maxAttendees={event.maxAttendees}
                  category={event.category}
                  imageUrl={event.thumbnail && event.thumbnail.trim() ? event.thumbnail : undefined}
                  href={eventHref(event)}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <ul className={rowListClass}>
              {events.map((event, index) => (
                <EventListItem
                  key={event.id}
                  id={event.id}
                  title={event.title}
                  description={event.description}
                  date={event.date}
                  time={event.time}
                  location={event.location}
                  type={event.type}
                  attendees={event.attendees}
                  maxAttendees={event.maxAttendees}
                  category={event.category}
                  thumbnail={event.thumbnail}
                  href={eventHref(event)}
                  index={index}
                />
              ))}
            </ul>
          )}

          {hasMore && (
            <LoadMore loading={loadingMore} onClick={handleLoadMore}>
              {t('common.site.community.loadMore', 'Load more')}
            </LoadMore>
          )}
        </>
      ) : searchQuery || filtersActive ? (
        <EmptyState
          icon={<Calendar />}
          title={t('common.site.community.noEventsMatch', 'No events match')}
          description={t('common.site.community.tryOtherEventFilters', 'Try a different search, or clear the filters to see every event.')}
          action={
            <PillButton variant="outline" onClick={clearAll}>
              {t('common.site.community.clearFilters', 'Clear filters')}
            </PillButton>
          }
        />
      ) : (
        <EmptyState
          icon={<Calendar />}
          title={t('common.site.community.noEventsYet', 'No events right now')}
          description={t('common.site.community.noEventsYetBody', 'Workshops, meetups and hackathons appear here when organizers publish them.')}
        />
      )}
    </div>
  );
};
