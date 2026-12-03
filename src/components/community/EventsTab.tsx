import { useState, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';
import { SearchBar } from './SearchBar';
import { EventListItem } from './EventListItem';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Filter, Loader2, SlidersHorizontal } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-3 w-full justify-center items-center">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t('common.events.searchPlaceholder', 'Search events by name, location, category...')}
          className="w-full md:max-w-md"
        />
        
        {/* Desktop Filters - Inline */}
        <div className="hidden md:flex items-center gap-2 flex-wrap justify-center">
          <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as EventType)}>
            <SelectTrigger className="w-[140px] bg-background">
              <SelectValue placeholder={t('common.events.type', 'Type')} />
            </SelectTrigger>
            <SelectContent className="bg-background/95 backdrop-blur-sm border shadow-lg">
              <SelectItem value="All">{t('common.events.anyType', 'Any Type')}</SelectItem>
              <SelectItem value="In-Person">{t('common.events.inPerson', 'In-Person')}</SelectItem>
              <SelectItem value="Online">{t('common.events.online', 'Online')}</SelectItem>
              <SelectItem value="Hybrid">{t('common.events.hybrid', 'Hybrid')}</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[140px] bg-background">
              <SelectValue placeholder={t('common.events.category', 'Category')} />
            </SelectTrigger>
            <SelectContent className="bg-background/95 backdrop-blur-sm border shadow-lg">
              <SelectItem value="All">{t('common.events.anyCategory', 'Any Category')}</SelectItem>
              <SelectItem value="Workshop">{t('common.events.workshop', 'Workshop')}</SelectItem>
              <SelectItem value="Networking">{t('common.events.networking', 'Networking')}</SelectItem>
              <SelectItem value="Hackathon">{t('common.events.hackathon', 'Hackathon')}</SelectItem>
              <SelectItem value="Conference">{t('common.events.conference', 'Conference')}</SelectItem>
              <SelectItem value="Meetup">{t('common.events.meetup', 'Meetup')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={dateFilter} onValueChange={(value) => setDateFilter(value as typeof dateFilter)}>
            <SelectTrigger className="w-[140px] bg-background">
              <SelectValue placeholder={t('common.events.date', 'Date')} />
            </SelectTrigger>
            <SelectContent className="bg-background/95 backdrop-blur-sm border shadow-lg">
              <SelectItem value="All">{t('common.events.anyTime', 'Any Time')}</SelectItem>
              <SelectItem value="Upcoming">{t('common.events.upcoming', 'Upcoming')}</SelectItem>
              <SelectItem value="This Week">{t('common.events.thisWeek', 'This Week')}</SelectItem>
              <SelectItem value="This Month">{t('common.events.thisMonth', 'This Month')}</SelectItem>
            </SelectContent>
          </Select>

          {(typeFilter !== 'All' || categoryFilter !== 'All' || dateFilter !== 'All') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTypeFilter('All');
                setCategoryFilter('All');
                setDateFilter('All');
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              {t('common.actions.clear', 'Clear')}
            </Button>
          )}
        </div>

        {/* Mobile Filters - Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full md:hidden">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              {t('common.community.filters', 'Filters')}
              {(typeFilter !== 'All' || categoryFilter !== 'All' || dateFilter !== 'All') && (
                <span className="ml-2 flex h-2 w-2 rounded-full bg-primary dark:bg-foreground" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 bg-card border-border shadow-lg" align="center">
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-foreground">{t('common.events.eventType', 'Event Type')}</h4>
                <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as EventType)}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder={t('common.events.selectType', 'Select type')} />
                  </SelectTrigger>
                  <SelectContent className="bg-background/95 backdrop-blur-sm border shadow-lg">
                    <SelectItem value="All">{t('common.events.anyType', 'Any Type')}</SelectItem>
                    <SelectItem value="In-Person">{t('common.events.inPerson', 'In-Person')}</SelectItem>
                    <SelectItem value="Online">{t('common.events.online', 'Online')}</SelectItem>
                    <SelectItem value="Hybrid">{t('common.events.hybrid', 'Hybrid')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-foreground">{t('common.events.category', 'Category')}</h4>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder={t('common.events.selectCategory', 'Select category')} />
                  </SelectTrigger>
                  <SelectContent className="bg-background/95 backdrop-blur-sm border shadow-lg">
                    <SelectItem value="All">{t('common.events.anyCategory', 'Any Category')}</SelectItem>
                    <SelectItem value="Workshop">{t('common.events.workshop', 'Workshop')}</SelectItem>
                    <SelectItem value="Networking">{t('common.events.networking', 'Networking')}</SelectItem>
                    <SelectItem value="Hackathon">{t('common.events.hackathon', 'Hackathon')}</SelectItem>
                    <SelectItem value="Conference">{t('common.events.conference', 'Conference')}</SelectItem>
                    <SelectItem value="Meetup">{t('common.events.meetup', 'Meetup')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-foreground">{t('common.events.dateRange', 'Date Range')}</h4>
                <Select value={dateFilter} onValueChange={(value) => setDateFilter(value as typeof dateFilter)}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder={t('common.events.selectDateRange', 'Select date range')} />
                  </SelectTrigger>
                  <SelectContent className="bg-background/95 backdrop-blur-sm border shadow-lg">
                    <SelectItem value="All">{t('common.events.anyTime', 'Any Time')}</SelectItem>
                    <SelectItem value="Upcoming">{t('common.events.upcoming', 'Upcoming')}</SelectItem>
                    <SelectItem value="This Week">{t('common.events.thisWeek', 'This Week')}</SelectItem>
                    <SelectItem value="This Month">{t('common.events.thisMonth', 'This Month')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-2 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setTypeFilter('All');
                    setCategoryFilter('All');
                    setDateFilter('All');
                  }}
                  className="w-full"
                >
                  {t('common.community.clearFilters', 'Clear Filters')}
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Events Display */}
      {loading ? (
        /* Loading Skeletons */
        <div className="space-y-0 divide-y divide-border">
          {[...Array(10)].map((_, index) => (
            <div key={index} className="flex items-center gap-4 py-4 px-2">
              <Skeleton className="h-14 w-14 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-56" />
                <Skeleton className="h-4 w-40" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-32 rounded-full" />
                </div>
              </div>
              <Skeleton className="h-9 w-24" />
            </div>
          ))}
        </div>
      ) : events.length > 0 ? (
        <>
          <div className="space-y-0 divide-y divide-border">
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
                onClick={() => window.location.href = `/e/${event.id}`}
                index={index}
              />
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="flex justify-center pt-8">
              <Button
                onClick={handleLoadMore}
                variant="outline"
                size="lg"
                disabled={loadingMore}
                className="min-w-[200px]"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('common.loading', 'Loading...')}
                  </>
                ) : (
                  t('common.events.loadMoreEvents', 'Load More Events')
                )}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold mb-2">{t('common.events.noEventsFound', 'No events found')}</h3>
          <p className="text-muted-foreground">
            {searchQuery || typeFilter !== 'All' 
              ? t('common.events.tryAdjustingFilters', 'Try adjusting your search or filters') 
              : t('common.events.noUpcomingEvents', 'No upcoming events at the moment')}
          </p>
        </div>
      )}
    </div>
  );
};

