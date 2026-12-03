import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  SitePage, Section, Panel, SiteCard, Heading, MonoLabel, StatusTag, PillButton, EmptyState, Shimmer,
} from '@/components/site';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { rsvpToEvent, cancelRsvp, getEventAttendees } from '@/services/eventService';
import { toast } from 'sonner';
import {
  Calendar,
  MapPin,
  ArrowLeft,
  ArrowUpRight,
  Video,
  Building,
  Globe,
  Check,
  UserPlus,
} from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  locationDetails?: string;
  type: 'In-Person' | 'Online' | 'Hybrid';
  attendees: number;
  maxAttendees?: number;
  category: string;
  organizer?: string;
  organizerName?: string;
  organizerId?: string;
  thumbnail?: string;
  coverImage?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

const EventDetails = () => {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [hasRsvpd, setHasRsvpd] = useState(false);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [attendeesList, setAttendeesList] = useState<any[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const eventDoc = await getDoc(doc(db, 'events', id));
        
        if (eventDoc.exists()) {
          const data = eventDoc.data();
          const eventData = {
            id: eventDoc.id,
            title: data.title,
            description: data.description || '',
            date: data.date,
            time: data.time,
            location: data.location,
            locationDetails: data.locationDetails,
            type: data.type,
            attendees: data.attendees || 0,
            maxAttendees: data.maxAttendees,
            category: data.category,
            organizer: data.organizer,
            organizerName: data.organizerName,
            organizerId: data.organizerId,
            thumbnail: data.thumbnail,
            coverImage: data.coverImage || data.thumbnail,
            coordinates: data.coordinates,
          };
          setEvent(eventData);
          
          // Check if user has RSVP'd
          if (user && data.attendeeIds && Array.isArray(data.attendeeIds)) {
            setHasRsvpd(data.attendeeIds.includes(user.uid));
          }
          
          // Load attendees if user is organizer or has RSVP'd
          if (user && (data.organizerId === user.uid || data.attendeeIds?.includes(user.uid))) {
            loadAttendees(data.attendeeIds || []);
          }
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching event:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, user]);

  const loadAttendees = async (attendeeIds: string[]) => {
    if (attendeeIds.length === 0) {
      setAttendeesList([]);
      return;
    }
    
    try {
      setLoadingAttendees(true);
      // Fetch user profiles for attendees
      const profiles = await Promise.all(
        attendeeIds.map(async (userId) => {
          try {
            const profileDoc = await getDoc(doc(db, 'profiles', userId));
            if (profileDoc.exists()) {
              const profileData = profileDoc.data();
              return {
                id: userId,
                name: `${profileData.firstName || ''} ${profileData.lastName || ''}`.trim() || t('common.eventDetails.anonymous', 'Anonymous'),
                email: null, // never expose attendee emails on the public event page
                photo: profileData.photo,
              };
            }
            return { id: userId, name: t('common.eventDetails.anonymous', 'Anonymous'), email: null, photo: null };
          } catch (err) {
            return { id: userId, name: t('common.eventDetails.anonymous', 'Anonymous'), email: null, photo: null };
          }
        })
      );
      setAttendeesList(profiles);
    } catch (err) {
      console.error('Error loading attendees:', err);
    } finally {
      setLoadingAttendees(false);
    }
  };

  const handleRsvp = async () => {
    if (!user) {
      // Redirect to sign in with return path
      const currentPath = `/e/${id}`;
      navigate(`/signin?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }
    
    // Check if user is a participant
    if (user.userType !== 'participant') {
      toast.error(t('common.eventDetails.participantsOnlyRsvp', 'Only GenLink participant accounts can RSVP to events'));
      return;
    }
    
    if (!event) return;
    
    setRsvpLoading(true);
    try {
      if (hasRsvpd) {
        // Cancel RSVP
        const success = await cancelRsvp(event.id, user.uid);
        if (success) {
          setHasRsvpd(false);
          setEvent({ ...event, attendees: event.attendees - 1 });
          // Remove from attendees list
          setAttendeesList(attendeesList.filter(a => a.id !== user.uid));
        }
      } else {
        // RSVP
        const success = await rsvpToEvent(event.id, user.uid);
        if (success) {
          setHasRsvpd(true);
          setEvent({ ...event, attendees: event.attendees + 1 });
          // Add to attendees list
          try {
            const profileDoc = await getDoc(doc(db, 'profiles', user.uid));
            const profileData = profileDoc.exists() ? profileDoc.data() : {};
            const userProfile = {
              id: user.uid,
              name: `${profileData.firstName || ''} ${profileData.lastName || ''}`.trim() || user.email || t('common.eventDetails.anonymous', 'Anonymous'),
              email: user.email,
              photo: profileData.photo,
            };
            setAttendeesList([...attendeesList, userProfile]);
          } catch (err) {
            console.error('Error fetching user profile:', err);
          }
        }
      }
    } finally {
      setRsvpLoading(false);
    }
  };

  const backLabel = t('common.site.event.back', 'All events');

  if (loading) {
    return (
      <SitePage>
        <div role="status" aria-label={t('common.site.states.loading', 'Loading')}>
          <Section flush className="pt-4 md:pt-6">
            <Panel>
              <Shimmer className="h-24 w-full rounded-none md:h-32" />
              <div className="px-6 pb-8 md:px-10 md:pb-10">
                <div className="-mt-10 h-[88px] w-20 rounded-[20px] border border-site-hairline bg-site-card md:-mt-12 md:h-[104px] md:w-24" />
                <Shimmer className="mt-6 h-10 w-3/4 max-w-xl" />
                <Shimmer className="mt-4 h-5 w-1/2 max-w-xs" />
                <div className="mt-8 flex gap-10 border-t border-site-hairline pt-6">
                  <Shimmer className="h-11 w-28" />
                  <Shimmer className="h-11 w-16" />
                  <Shimmer className="hidden h-11 w-24 sm:block" />
                  <Shimmer className="hidden h-11 w-20 sm:block" />
                </div>
              </div>
            </Panel>
          </Section>
          <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
              <div className="rounded-card border border-site-hairline bg-site-card p-6 lg:order-last lg:self-start">
                <Shimmer className="h-6 w-40" />
                <Shimmer className="mt-3 h-4 w-full" />
                <Shimmer className="mt-6 h-12 w-full rounded-full" />
                <Shimmer className="mt-6 h-1.5 w-full" />
              </div>
              <div className="space-y-6">
                <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
                  <Shimmer className="h-6 w-40" />
                  <div className="mt-5 space-y-3">
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-1/2" />
                  </div>
                </div>
                <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
                  <Shimmer className="h-6 w-32" />
                  <Shimmer className="mt-5 aspect-[16/9] w-full rounded-field" />
                </div>
              </div>
            </div>
          </Section>
        </div>
      </SitePage>
    );
  }

  if (error || !event) {
    return (
      <SitePage>
        <Section width="narrow" className="pb-16 md:pb-24">
          <h1 className="sr-only">{t('common.site.event.notFoundTitle', 'Event not found')}</h1>
          <EmptyState
            icon={<Calendar />}
            title={t('common.site.event.notFoundTitle', 'Event not found')}
            description={t('common.site.event.notFoundBody', 'This event does not exist or has been removed.')}
            action={
              <PillButton asChild variant="outline">
                <Link to="/community/events">
                  <ArrowLeft aria-hidden="true" />
                  {backLabel}
                </Link>
              </PillButton>
            }
          />
        </Section>
      </SitePage>
    );
  }

  const eventDate = new Date(event.date);
  const isFull = event.attendees >= event.maxAttendees;
  const isPast = eventDate < new Date();
  const hasDate = !Number.isNaN(eventDate.getTime());
  const fillPercent = event.maxAttendees ? Math.min(100, Math.round((event.attendees / event.maxAttendees) * 100)) : 0;
  const organizerName = event.organizerName || event.organizer;

  const getEventIcon = () => {
    switch (event.type) {
      case 'Online':
        return <Video className="size-3" aria-hidden="true" />;
      case 'In-Person':
        return <Building className="size-3" aria-hidden="true" />;
      case 'Hybrid':
        return <Globe className="size-3" aria-hidden="true" />;
      default:
        return <Calendar className="size-3" aria-hidden="true" />;
    }
  };

  return (
    <SitePage>
      <Section flush className="pt-4 md:pt-6">
        <Panel>
          {/* Colour band: meadow marks event pages. The cover image sits on top of it when there is one. */}
          <div className={`site-gradient-meadow site-grain relative p-4 md:p-6 ${event.coverImage ? 'h-40 md:h-64' : 'h-24 md:h-32'}`}>
            {event.coverImage && (
              <img src={event.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
            )}
            <PillButton asChild variant="white" className="relative">
              <Link to="/community/events">
                <ArrowLeft aria-hidden="true" />
                {backLabel}
              </Link>
            </PillButton>
          </div>

          <div className="px-6 pb-8 md:px-10 md:pb-10">
            {/* Date block */}
            <div className="relative z-10 -mt-10 flex h-[88px] w-20 shrink-0 flex-col items-center justify-center rounded-[20px] border border-site-hairline bg-site-card shadow-site md:-mt-12 md:h-[104px] md:w-24">
              {hasDate ? (
                <>
                  <MonoLabel>{eventDate.toLocaleDateString('en-US', { month: 'short' })}</MonoLabel>
                  <span className="mt-0.5 text-4xl font-semibold leading-none tracking-tight tabular-nums text-site-ink md:text-5xl">
                    {eventDate.getDate()}
                  </span>
                </>
              ) : (
                <Calendar className="size-7 text-site-body" aria-hidden="true" />
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 empty:hidden">
              {event.category && (
                <StatusTag className="max-w-full !whitespace-normal [overflow-wrap:anywhere]">{event.category}</StatusTag>
              )}
              {event.type && (
                <StatusTag>
                  {getEventIcon()}
                  {event.type}
                </StatusTag>
              )}
              {isPast && <StatusTag>{t('common.site.event.past', 'Past event')}</StatusTag>}
              {isFull && !isPast && <StatusTag tone="warning">{t('common.eventDetails.full', 'Full')}</StatusTag>}
              {!isFull && !isPast && <StatusTag tone="success">{t('common.eventDetails.open', 'Open')}</StatusTag>}
            </div>

            <Heading level={1} className="mt-4 max-w-4xl !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] [overflow-wrap:anywhere]">
              {event.title}
            </Heading>
            {organizerName && (
              <p className="mt-3 max-w-[65ch] text-lg leading-7 text-site-body [overflow-wrap:anywhere]">
                {t('common.site.event.organizedBy', 'Organized by')} <span className="font-medium text-site-ink">{organizerName}</span>
              </p>
            )}

            <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-site-hairline pt-6 sm:flex sm:flex-wrap sm:gap-x-12">
              <div className="col-span-2">
                <MonoLabel as="dt">{t('common.eventDetails.date', 'Date')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">
                  {hasDate
                    ? eventDate.toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })
                    : event.date}
                </dd>
              </div>
              <div>
                <MonoLabel as="dt">{t('common.eventDetails.time', 'Time')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">{event.time}</dd>
              </div>
              <div>
                <MonoLabel as="dt">{t('common.eventDetails.format', 'Format')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 text-site-ink">{event.type}</dd>
              </div>
              {/* As before the redesign, the location of an online event (often a meeting link) is not shown. */}
              {event.type !== 'Online' && event.location && (
                <div className="col-span-2 min-w-0">
                  <MonoLabel as="dt">{t('common.site.event.place', 'Place')}</MonoLabel>
                  <dd className="mt-1.5 text-lg font-semibold leading-6 text-site-ink [overflow-wrap:anywhere]">{event.location}</dd>
                </div>
              )}
            </dl>
          </div>
        </Panel>
      </Section>

      <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:order-last lg:self-start">
            <SiteCard className="!p-6">
              {/* RSVP */}
              {!isPast ? (
                <>
                  <h2 className="site-h4">
                    {hasRsvpd ? t('common.site.event.going', "You're going") : t('common.site.event.join', 'Join this event')}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-site-body text-pretty">
                    {user && user.userType !== 'participant'
                      ? t('common.eventDetails.participantsOnlyRsvp', 'Only GenLink participant accounts can RSVP to events')
                      : hasRsvpd
                      ? t('common.site.event.rsvpd', 'Your spot is saved. Cancel any time before the event.')
                      : event.maxAttendees && event.attendees >= event.maxAttendees
                      ? t('common.site.event.fullBody', 'Every spot is taken.')
                      : t('common.site.event.rsvpBody', 'RSVP to save your spot and see who else is going.')}
                  </p>
                  <PillButton
                    onClick={handleRsvp}
                    disabled={
                      (event.maxAttendees ? event.attendees >= event.maxAttendees : false) ||
                      (user && user.userType !== 'participant')
                    }
                    loading={rsvpLoading}
                    variant={hasRsvpd ? 'outline' : 'primary'}
                    size="lg"
                    className="mt-5 w-full"
                  >
                    {rsvpLoading ? (
                      hasRsvpd ? t('common.eventDetails.cancelling', 'Cancelling...') : t('common.eventDetails.rsvping', 'RSVPing...')
                    ) : hasRsvpd ? (
                      <>
                        <Check aria-hidden="true" />
                        {t('common.eventDetails.cancelRsvp', 'Cancel RSVP')}
                      </>
                    ) : (
                      <>
                        <UserPlus aria-hidden="true" />
                        {t('common.eventDetails.rsvp', 'RSVP')}
                      </>
                    )}
                  </PillButton>
                </>
              ) : (
                <>
                  <h2 className="site-h4">{t('common.site.event.endedTitle', 'This event has ended')}</h2>
                  <p className="mt-2 text-sm leading-6 text-site-body text-pretty">
                    {t('common.site.event.endedBody', 'RSVPs are closed.')}
                  </p>
                </>
              )}

              <div className="mt-6 border-t border-site-hairline pt-6">
                <div className="flex items-baseline justify-between gap-4">
                  <MonoLabel as="h3">{t('common.eventDetails.rsvps', 'RSVPs')}</MonoLabel>
                  <p className="tabular-nums text-site-body">
                    <span className="text-xl font-semibold text-site-ink">{event.attendees}</span>
                    {event.maxAttendees ? ` / ${event.maxAttendees}` : ''}
                  </p>
                </div>
                {event.maxAttendees ? (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-site-sunken" aria-hidden="true">
                    <div className="h-full rounded-full bg-site-ink" style={{ width: `${fillPercent}%` }} />
                  </div>
                ) : null}
              </div>
            </SiteCard>
          </aside>

          <div className="min-w-0 space-y-6">
            {/* Description */}
            <SiteCard as="section">
              <h2 className="site-h4">{t('common.site.event.about', 'About this event')}</h2>
              <p className="mt-4 max-w-[65ch] whitespace-pre-wrap text-base leading-7 text-site-body text-pretty [overflow-wrap:anywhere]">
                {event.description}
              </p>
            </SiteCard>

            {/* Location and map */}
            {event.type !== 'Online' && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.eventDetails.location', 'Location')}</h2>
                <div className="relative mt-5 aspect-[4/3] w-full overflow-hidden rounded-field border border-site-hairline bg-site-sunken sm:aspect-[16/9]">
                  {/* Sits behind the map, so a slow or blocked embed still shows the place instead of a hole. */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center" aria-hidden="true">
                    <span className="flex size-12 items-center justify-center rounded-full bg-site-card text-site-body">
                      <MapPin className="size-5" />
                    </span>
                    <span className="line-clamp-2 max-w-sm text-sm font-medium text-site-body [overflow-wrap:anywhere]">{event.location}</span>
                  </div>
                  <iframe
                    className="relative"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(event.location + (event.locationDetails ? ', ' + event.locationDetails : ''))}&output=embed`}
                    title={event.location}
                  />
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-site-ink [overflow-wrap:anywhere]">{event.location}</p>
                    {event.locationDetails && (
                      <p className="mt-0.5 text-sm text-site-body [overflow-wrap:anywhere]">{event.locationDetails}</p>
                    )}
                  </div>
                  <PillButton
                    variant="outline"
                    onClick={() => {
                      const query = encodeURIComponent(`${event.location}${event.locationDetails ? ', ' + event.locationDetails : ''}`);
                      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
                    }}
                  >
                    {t('common.site.event.openMaps', 'Open in Maps')}
                    <ArrowUpRight aria-hidden="true" />
                  </PillButton>
                </div>
              </SiteCard>
            )}

            {/* Attendees list */}
            {user && (event.organizerId === user.uid || hasRsvpd) && (
              <SiteCard as="section">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="site-h4">{t('common.eventDetails.attendees', 'Attendees')}</h2>
                  <MonoLabel className="tabular-nums">{event.attendees}</MonoLabel>
                </div>
                {loadingAttendees ? (
                  <div className="mt-5 space-y-4" role="status" aria-label={t('common.site.states.loading', 'Loading')}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Shimmer className="size-10 rounded-full" />
                        <Shimmer className="h-4 w-40" />
                      </div>
                    ))}
                  </div>
                ) : attendeesList.length > 0 ? (
                  <ul className="mt-5 grid grid-cols-1 gap-x-8 border-t border-site-hairline sm:grid-cols-2">
                    {attendeesList.map((attendee) => (
                      <li key={attendee.id} className="flex min-w-0 items-center gap-3 border-b border-site-hairline py-3">
                        <Avatar className="size-10 shrink-0">
                          <AvatarImage src={attendee.photo} alt="" className="object-cover" />
                          <AvatarFallback className="bg-site-sunken text-sm font-semibold text-site-ink">
                            {attendee.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0 truncate font-medium text-site-ink">{attendee.name}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-site-body">{t('common.eventDetails.noAttendeesYet', 'No attendees yet')}</p>
                )}
              </SiteCard>
            )}
          </div>
        </div>
      </Section>
    </SitePage>
  );
};

export default EventDetails;
