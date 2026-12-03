import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, query, collection, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { TeamService } from '@/services/teamService';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import {
  SitePage, Section, Panel, SiteCard, Heading, MonoLabel, StatusTag, PillButton, EmptyState, Shimmer,
} from '@/components/site';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/currency';
import {
  Users,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Target,
  UserPlus,
  Clock,
} from 'lucide-react';
import { Event } from '@/types/event';

interface TeamMemberWithProfile {
  id: string;
  userId: string;
  username?: string;
  name: string;
  email: string;
  photo: string;
  role: string;
  joinedAt: Date;
}

interface Challenge {
  id: string;
  title: string;
  description?: string;
  deadline?: string;
  prize?: string;
  total_prize?: number;
  currency?: string;
  organization?: string;
}

interface Team {
  id: string;
  name: string;
  description: string;
  challengeId: string;
  challengeTitle: string;
  challengeData?: Challenge;
  maxMembers: number;
  currentMembers: number;
  status: 'active' | 'inactive' | 'closed';
  visibility: 'public' | 'invite-only';
  tags: string[];
  createdAt: Date | null;
  lastActivity: Date | null;
  hasSubmitted: boolean;
  submittedAt?: Date;
}

const TeamDetails = () => {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [team, setTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<TeamMemberWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [hasPendingApplication, setHasPendingApplication] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [teamEvents, setTeamEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  // Presentational: lets the page tell "no events" from "events could not be read" (signed-out visitors are denied).
  const [eventsUnavailable, setEventsUnavailable] = useState(false);

  useEffect(() => {
    const fetchTeamDetails = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const teamDoc = await getDoc(doc(db, 'teams', id));
        
        if (teamDoc.exists()) {
          const data = teamDoc.data();
          
          // Fetch challenge data
          let challengeData: Challenge | undefined;
          if (data.challengeId) {
            try {
              const challengeDoc = await getDoc(doc(db, 'challenges', data.challengeId));
              if (challengeDoc.exists()) {
                const chalData = challengeDoc.data();
                challengeData = {
                  id: challengeDoc.id,
                  title: chalData.title,
                  description: chalData.description,
                  deadline: chalData.deadline,
                  prize: chalData.prize,
                  total_prize: chalData.total_prize,
                  currency: chalData.currency,
                  organization: chalData.companyInfo?.name || chalData.organization,
                };
              }
            } catch (err) {
              console.error('Error fetching challenge:', err);
            }
          }
          
          // Fetch members using TeamService (from subcollection)
          let membersList: TeamMemberWithProfile[] = [];
          try {
            const teamMembers = await TeamService.getTeamMembersWithProfiles(id);
            membersList = teamMembers as TeamMemberWithProfile[];
          } catch (err) {
            console.error('Error fetching team members:', err);
          }

          setTeam({
            id: teamDoc.id,
            name: data.name,
            description: data.description || '',
            challengeId: data.challengeId,
            challengeTitle: data.challengeTitle,
            challengeData,
            maxMembers: data.maxMembers,
            currentMembers: data.currentMembers || 0,
            status: data.status,
            visibility: data.visibility,
            tags: data.tags || [],
            createdAt: data.createdAt?.toDate?.() || (data.createdAt ? new Date(data.createdAt) : null),
            lastActivity: data.lastActivity?.toDate?.() || data.updatedAt?.toDate?.() || null,
            hasSubmitted: data.hasSubmitted || false,
            submittedAt: data.submittedAt?.toDate?.(),
          });
          setMembers(membersList);
          
          // Check membership and application status (only if authenticated)
          if (user) {
            try {
              const memberInfo = await TeamService.getTeamMember(id, user.uid);
              setIsMember(!!memberInfo);
              
              // Check if user has pending application
              const applicationsQuery = query(
                collection(db, 'teams', id, 'applications'),
                where('applicantId', '==', user.uid),
                where('status', '==', 'pending')
              );
              const applicationsSnap = await getDocs(applicationsQuery);
              setHasPendingApplication(!applicationsSnap.empty);
            } catch (err) {
              // User might not have access to check membership, that's okay
              console.warn('Could not check membership status:', err);
              setIsMember(false);
              setHasPendingApplication(false);
            }
          } else {
            setIsMember(false);
            setHasPendingApplication(false);
          }
          
          // Fetch events created by team members (events are isolated, but we show events by team members)
          try {
            setLoadingEvents(true);
            setEventsUnavailable(false);
            // Get team member IDs
            const membersSnap = await getDocs(collection(db, 'teams', id, 'members'));
            const memberIds = membersSnap.docs.map(doc => doc.id);
            
            if (memberIds.length > 0) {
              // Query events where organizerId is one of the team members
              // Note: Firestore 'in' queries are limited to 10 items, so we need to batch
              const allEvents: Event[] = [];
              
              for (let i = 0; i < memberIds.length; i += 10) {
                const batch = memberIds.slice(i, i + 10);
                const eventsQuery = query(
                  collection(db, 'events'),
                  where('organizerId', 'in', batch),
                  where('status', '==', 'published'),
                  where('visibility', '==', 'public')
                );
                const eventsSnap = await getDocs(eventsQuery);
                const eventsList = eventsSnap.docs.map(eventDoc => ({
                  id: eventDoc.id,
                  ...eventDoc.data(),
                  createdAt: eventDoc.data().createdAt?.toDate ? eventDoc.data().createdAt.toDate() : new Date(eventDoc.data().createdAt),
                  updatedAt: eventDoc.data().updatedAt?.toDate ? eventDoc.data().updatedAt.toDate() : new Date(eventDoc.data().updatedAt),
                })) as Event[];
                allEvents.push(...eventsList);
              }
              
              setTeamEvents(allEvents);
            }
          } catch (err) {
            console.error('Error fetching team member events:', err);
            setEventsUnavailable(true);
          } finally {
            setLoadingEvents(false);
          }
        } else {
          setError(true);
        }
      } catch (err: any) {
        console.error('Error fetching team:', err);
        // If it's a permissions error and team might be private, show a more helpful message
        if (err?.code === 'permission-denied') {
          setError(true);
        } else {
          setError(true);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTeamDetails();
  }, [id, user]);

  const handleRequestToJoin = async () => {
    if (!team || !id) {
      return;
    }

    // If user is not logged in, redirect to signin with return URL
    if (!user) {
      const currentUrl = window.location.pathname + window.location.search;
      navigate(`/signin?redirect=${encodeURIComponent(currentUrl)}`);
      return;
    }

    if (team.currentMembers >= team.maxMembers) {
      toast.error(t('common.teamDetails.teamFullCapacity', 'Team is at full capacity'));
      return;
    }

    setRequesting(true);
    try {
      const message = t('common.teamDetails.requestMessageTemplate', 'I would like to join {{teamName}} for the {{challengeTitle}} challenge.')
        .replace('{{teamName}}', team.name)
        .replace('{{challengeTitle}}', team.challengeTitle);
      await TeamService.createTeamApplication(id, user.uid, message);
      toast.success(t('common.teamDetails.joinRequestSubmitted', 'Join request submitted! The team admin will review your request.'));
      setHasPendingApplication(true);
    } catch (error: any) {
      console.error('Error requesting to join:', error);
      toast.error(error.message || t('common.teamDetails.joinRequestError', 'Failed to submit join request'));
    } finally {
      setRequesting(false);
    }
  };

  const backLabel = t('common.site.team.back', 'All teams');

  if (loading) {
    return (
      <SitePage>
        <div role="status" aria-label={t('common.site.states.loading', 'Loading')}>
          <Section flush className="pt-4 md:pt-6">
            <Panel>
              <Shimmer className="h-24 w-full rounded-none md:h-32" />
              <div className="px-6 pb-8 md:px-10 md:pb-10">
                <div className="-mt-10 size-20 rounded-[20px] border-4 border-site-card bg-site-sunken md:-mt-12 md:size-24" />
                <Shimmer className="mt-6 h-10 w-2/3 max-w-md" />
                <Shimmer className="mt-4 h-5 w-1/2 max-w-xs" />
                <div className="mt-8 flex gap-10 border-t border-site-hairline pt-6">
                  <Shimmer className="h-11 w-16" />
                  <Shimmer className="h-11 w-20" />
                  <Shimmer className="hidden h-11 w-28 sm:block" />
                  <Shimmer className="hidden h-11 w-28 sm:block" />
                </div>
              </div>
            </Panel>
          </Section>
          <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
              <div className="rounded-card border border-site-hairline bg-site-card p-6 lg:order-last lg:self-start">
                <Shimmer className="h-3 w-20" />
                <Shimmer className="mt-4 h-9 w-24" />
                <Shimmer className="mt-4 h-1.5 w-full" />
                <Shimmer className="mt-6 h-10 w-full rounded-full" />
              </div>
              <div className="space-y-6">
                <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
                  <Shimmer className="h-6 w-40" />
                  <div className="mt-5 space-y-3">
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-1/2" />
                  </div>
                </div>
                <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
                  <Shimmer className="h-6 w-32" />
                  <div className="mt-5 space-y-4">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Shimmer className="size-11 rounded-full" />
                        <Shimmer className="h-4 w-40" />
                        <Shimmer className="ml-auto h-5 w-16 rounded-full" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </SitePage>
    );
  }

  if (error || !team) {
    return (
      <SitePage>
        <Section width="narrow" className="pb-16 md:pb-24">
          <h1 className="sr-only">{t('common.site.team.notFoundTitle', 'Team not found')}</h1>
          <EmptyState
            icon={<Users />}
            title={t('common.site.team.notFoundTitle', 'Team not found')}
            description={t('common.site.team.notFoundBody', 'This team does not exist, has been removed, or is private.')}
            action={
              <PillButton asChild variant="outline">
                <Link to="/community/teams">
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

  const isFull = team.currentMembers >= team.maxMembers;
  const teamName = team.name || '';
  const teamInitials =
    teamName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase() || '?';
  const openSpots = Math.max((team.maxMembers || 0) - team.currentMembers, 0);
  const fillPercent = team.maxMembers > 0 ? Math.min(100, Math.round((team.currentMembers / team.maxMembers) * 100)) : 0;
  const formatDay = (date: Date | null) =>
    date ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  const canRequest = team.visibility === 'public' && !isMember && !hasPendingApplication && team.currentMembers < team.maxMembers;
  const isPending = hasPendingApplication && !isMember && !!user;

  return (
    <SitePage>
      <Section flush className="pt-4 md:pt-6">
        <Panel>
          {/* Colour band: sunrise marks team pages. */}
          <div className="site-gradient-sunrise site-grain h-24 p-4 md:h-32 md:p-6">
            <PillButton asChild variant="white">
              <Link to="/community/teams">
                <ArrowLeft aria-hidden="true" />
                {backLabel}
              </Link>
            </PillButton>
          </div>

          <div className="px-6 pb-8 md:px-10 md:pb-10">
            <div
              className="relative z-10 -mt-10 flex size-20 shrink-0 items-center justify-center rounded-[20px] border-4 border-site-card bg-site-sunken md:-mt-12 md:size-24"
              aria-hidden="true"
            >
              <span className="text-2xl font-semibold text-site-ink md:text-3xl">{teamInitials}</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 empty:hidden">
              {team.visibility === 'invite-only' && (
                <StatusTag>
                  <Lock className="size-3" aria-hidden="true" />
                  {t('common.teamDetails.private', 'Private')}
                </StatusTag>
              )}
              {team.hasSubmitted && (
                <StatusTag tone="success">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  {t('common.teamDetails.submitted', 'Submitted')}
                </StatusTag>
              )}
              {isFull && <StatusTag tone="warning">{t('common.teamDetails.full', 'Full')}</StatusTag>}
            </div>

            <Heading level={1} className="mt-4 max-w-4xl !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] [overflow-wrap:anywhere]">
              {team.name}
            </Heading>
            {team.challengeTitle && (
              <p className="mt-3 flex max-w-[65ch] items-start gap-2 text-lg leading-7 text-site-body">
                <Target className="mt-1.5 size-4 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{team.challengeTitle}</span>
              </p>
            )}

            <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-site-hairline pt-6 sm:flex sm:flex-wrap sm:gap-x-12">
              <div>
                <MonoLabel as="dt">{t('common.teamDetails.members', 'Members')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">
                  {team.currentMembers}/{team.maxMembers}
                </dd>
              </div>
              <div>
                <MonoLabel as="dt">{t('common.teamDetails.status', 'Status')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 capitalize text-site-ink">
                  {team.status === 'active' ? t('common.teamDetails.active', 'Active') : team.status}
                </dd>
              </div>
              <div>
                <MonoLabel as="dt">{t('common.teamDetails.created', 'Created')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">{formatDay(team.createdAt)}</dd>
              </div>
              <div>
                <MonoLabel as="dt">{t('common.site.team.lastActive', 'Last active')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">{formatDay(team.lastActivity)}</dd>
              </div>
            </dl>
          </div>
        </Panel>
      </Section>

      <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:order-last lg:self-start">
            <SiteCard className="!p-6">
              <MonoLabel as="h2">{t('common.teamDetails.members', 'Members')}</MonoLabel>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight tabular-nums text-site-ink">{team.currentMembers}</span>
                <span className="text-lg tabular-nums text-site-body">/ {team.maxMembers}</span>
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-site-sunken" aria-hidden="true">
                <div className="h-full rounded-full bg-site-ink" style={{ width: `${fillPercent}%` }} />
              </div>
              <p className="mt-3 text-sm text-site-body tabular-nums">
                {isFull
                  ? t('common.site.team.noSpots', 'No open spots')
                  : openSpots === 1
                  ? t('common.site.team.oneSpot', '1 open spot')
                  : t('common.site.team.openSpots', '{{count}} open spots').replace('{{count}}', String(openSpots))}
              </p>

              {/* Request to join (public teams only) */}
              {canRequest && (
                <div className="mt-6 border-t border-site-hairline pt-6">
                  <h3 className="site-h4">{t('common.site.team.joinTitle', 'Want to join?')}</h3>
                  <p className="mt-2 text-sm leading-6 text-site-body text-pretty">
                    {user
                      ? t('common.site.team.joinBody', 'Send a request. The team admin reviews it and approves or declines.')
                      : t('common.site.team.joinBodySignedOut', 'Sign in to send a request. The team admin reviews it and approves or declines.')}
                  </p>
                  <PillButton
                    onClick={handleRequestToJoin}
                    disabled={team.currentMembers >= team.maxMembers}
                    loading={requesting}
                    className="mt-5 w-full"
                  >
                    {!requesting && <UserPlus aria-hidden="true" />}
                    {user ? t('common.site.team.request', 'Request to join') : t('common.site.team.signIn', 'Sign in to join')}
                  </PillButton>
                </div>
              )}

              {/* Pending application status */}
              {isPending && (
                <div className="mt-6 flex gap-3 rounded-field bg-site-warning/10 p-4" role="status">
                  <Clock className="mt-0.5 size-4 shrink-0 text-site-warning" aria-hidden="true" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-site-ink">{t('common.site.team.pendingTitle', 'Request pending')}</h3>
                    <p className="mt-1 text-sm leading-6 text-site-body text-pretty">
                      {t('common.site.team.pendingBody', 'The team admin is reviewing your request. You will be notified of the decision.')}
                    </p>
                  </div>
                </div>
              )}
            </SiteCard>
          </aside>

          <div className="min-w-0 space-y-6">
            {(team.description || team.tags.length > 0) && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.site.team.about', 'About this team')}</h2>
                {team.description && (
                  <p className="mt-4 max-w-[65ch] whitespace-pre-wrap text-base leading-7 text-site-body text-pretty [overflow-wrap:anywhere]">
                    {team.description}
                  </p>
                )}
                {team.tags.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {team.tags.map((tag, index) => (
                      <li key={index} className="max-w-full">
                        <StatusTag className="max-w-full !whitespace-normal [overflow-wrap:anywhere]">{tag}</StatusTag>
                      </li>
                    ))}
                  </ul>
                )}
              </SiteCard>
            )}

            {/* Team members */}
            <SiteCard as="section">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="site-h4">{t('common.site.team.membersTitle', 'Team members')}</h2>
                <MonoLabel className="tabular-nums">{members.length}</MonoLabel>
              </div>
              {members.length > 0 ? (
                <ul className="mt-5 divide-y divide-site-hairline border-t border-site-hairline">
                  {members.map((member) => (
                    <li key={member.userId}>
                      <Link
                        to={`/u/${member.username || member.userId}`}
                        className="group flex min-h-16 items-center gap-4 py-3"
                      >
                        <Avatar className="size-11 shrink-0">
                          <AvatarImage src={member.photo} alt="" className="object-cover" />
                          <AvatarFallback className="bg-site-sunken text-sm font-semibold text-site-ink">
                            {member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0 flex-1 truncate font-semibold text-site-ink underline-offset-4 group-hover:underline">
                          {member.name}
                        </span>
                        {member.role && <StatusTag className="shrink-0">{member.role}</StatusTag>}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-site-body">{t('common.site.team.noMembers', 'No members to show.')}</p>
              )}
            </SiteCard>

            {/* Challenge */}
            {team.challengeData && (
              <SiteCard as="section">
                <MonoLabel as="h2">{t('common.site.team.challenge', 'Challenge')}</MonoLabel>
                <h3 className="site-h4 mt-3 [overflow-wrap:anywhere]">{team.challengeData.title}</h3>
                {team.challengeData.organization && (
                  <p className="mt-1.5 text-site-body [overflow-wrap:anywhere]">
                    {t('common.projectShowcase.by', 'by')} {team.challengeData.organization}
                  </p>
                )}
                {team.challengeData.description && (
                  <p className="mt-4 line-clamp-3 max-w-[65ch] leading-7 text-site-body text-pretty [overflow-wrap:anywhere]">
                    {team.challengeData.description}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-t border-site-hairline pt-6">
                  <dl className="flex flex-wrap gap-x-10 gap-y-5">
                    {team.challengeData.total_prize > 0 && (
                      <div>
                        <MonoLabel as="dt">{t('common.site.team.prize', 'Prize pool')}</MonoLabel>
                        <dd className="mt-1.5 text-lg font-semibold tabular-nums text-site-ink">
                          {formatCurrency(team.challengeData.total_prize, team.challengeData.currency)}
                        </dd>
                      </div>
                    )}
                    {team.challengeData.deadline && (
                      <div>
                        <MonoLabel as="dt">{t('common.teamDetails.deadline', 'Deadline')}</MonoLabel>
                        <dd className="mt-1.5 text-lg font-semibold tabular-nums text-site-ink">
                          {new Date(team.challengeData.deadline).toLocaleDateString()}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <PillButton variant="outline" onClick={() => navigate(`/challenge/${team.challengeId}`)}>
                    {t('common.site.team.viewChallenge', 'View challenge')}
                    <ArrowRight aria-hidden="true" />
                  </PillButton>
                </div>
              </SiteCard>
            )}

            {/* Team events: hidden when the query was refused, so a permission failure never reads as "0 events" */}
            {!eventsUnavailable && (
            <SiteCard as="section">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="site-h4">{t('common.site.team.events', 'Team events')}</h2>
                {!loadingEvents && <MonoLabel className="tabular-nums">{teamEvents.length}</MonoLabel>}
              </div>
              {loadingEvents ? (
                <div className="mt-5 space-y-4" role="status" aria-label={t('common.site.states.loading', 'Loading')}>
                  <Shimmer className="h-12 w-full" />
                  <Shimmer className="h-12 w-full" />
                </div>
              ) : teamEvents.length > 0 ? (
                <ul className="mt-5 divide-y divide-site-hairline border-t border-site-hairline">
                  {teamEvents.map((event) => {
                    const eventDate = new Date(event.date);
                    const isPast = eventDate < new Date();

                    return (
                      <li key={event.id}>
                        <Link
                          to={`/e/${event.id}`}
                          className="group grid gap-x-8 gap-y-1.5 py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto] sm:items-center"
                        >
                          <MonoLabel className="tabular-nums">
                            {eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </MonoLabel>
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-semibold text-site-ink underline-offset-4 [overflow-wrap:anywhere] group-hover:underline">
                              {event.title}
                            </span>
                            <span className="mt-0.5 block truncate text-sm text-site-body tabular-nums">
                              {[event.time, event.location].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          <span className="mt-1 flex flex-wrap gap-2 sm:mt-0 sm:justify-end">
                            {event.type && <StatusTag>{event.type}</StatusTag>}
                            {isPast && <StatusTag>{t('common.site.team.pastEvent', 'Past')}</StatusTag>}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-site-body">{t('common.site.team.noEvents', 'No events from this team yet.')}</p>
              )}
            </SiteCard>
            )}
          </div>
        </div>
      </Section>
    </SitePage>
  );
};

export default TeamDetails;
