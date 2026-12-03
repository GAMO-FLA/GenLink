import { useState, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Trophy, Users, Award, Link2, Download, Globe, Copy,
  Share2, UserPlus, User, Star, Lock, SearchX, Check
} from 'lucide-react';
import { db, functions } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, setDoc, getDocs, updateDoc, increment, arrayUnion } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { format, isValid } from 'date-fns';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { TeamService } from '@/services/teamService';
import { Team } from '@/types/team';
import { formatCurrency } from '@/lib/currency';
import { cn, copyToClipboard } from '@/lib/utils';
import {
  SitePage, Section, Panel, SiteCard, Heading, MonoLabel, StatusTag, PillButton, PillTabs,
  EmptyState, Shimmer, SiteFAQ, openExternal, safeExternalUrl,
} from '@/components/site';

const pointsFunction = httpsCallable(functions, 'points');

export default function ChallengeView() {
  const { t } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [relatedChallenges, setRelatedChallenges] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isJoining, setIsJoining] = useState(false);
  const [userTeams, setUserTeams] = useState<Team[]>([]);
  const [showTeamJoinModal, setShowTeamJoinModal] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [hasInvitation, setHasInvitation] = useState(false);
  const [alreadyJoined, setAlreadyJoined] = useState(false);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    const fetchChallenge = async () => {
      if (!id) {
        navigate('/challenges');
        return;
      }

      try {
        setIsLoading(true);
        setAccessDenied(false);
        setAlreadyJoined(false);
        const challengeRef = doc(db, 'challenges', id);
        const challengeSnap = await getDoc(challengeRef);
        
        if (!challengeSnap.exists()) {
          toast.error(t('common.challengeView.challengeNotFound', 'Challenge not found'));
          navigate('/challenges');
          return;
        }
        
        const data = challengeSnap.data();
        
        // Visibility access check for private challenges
        if (data.visibility === 'private') {
          if (!user) {
            setAccessDenied(true);
            setIsLoading(false);
            return;
          }
          
          const isOrganizer = data.createdBy === user.uid;
          const isOrgMember = data.organizationId && user.organization?.id === data.organizationId;
          const isAdminUser = user.userType === 'admin';
          
          // Check if user has an invitation
          let invited = false;
          try {
            const invRef = doc(db, 'challenges', id, 'invitations', user.uid);
            const invSnap = await getDoc(invRef);
            invited = invSnap.exists();
            setHasInvitation(invited);
          } catch { /* ignore permission errors */ }
          
          let alreadyJoined = false;
          try {
            const joinRef = doc(db, 'users', user.uid, 'challenges', id);
            const joinSnap = await getDoc(joinRef);
            alreadyJoined = joinSnap.exists();
            setAlreadyJoined(alreadyJoined);
          } catch { /* ignore */ }
          
          if (!isOrganizer && !isOrgMember && !isAdminUser && !invited && !alreadyJoined) {
            setAccessDenied(true);
            setIsLoading(false);
            return;
          }
        }
        
        // For non-private challenges, check if user already joined
        if (data.visibility !== 'private' && user) {
          try {
            const joinRef = doc(db, 'users', user.uid, 'challenges', id);
            const joinSnap = await getDoc(joinRef);
            setAlreadyJoined(joinSnap.exists());
          } catch { /* ignore */ }
        }

        // For unlisted challenges, check if user has invitation (for join flow gating, not access)
        if (data.visibility === 'unlisted' && user) {
          try {
            const invRef = doc(db, 'challenges', id, 'invitations', user.uid);
            const invSnap = await getDoc(invRef);
            setHasInvitation(invSnap.exists());
          } catch { /* ignore */ }
        }
        
        // Fetch user teams if user is a participant
        if (user && user.userType === 'participant') {
          try {
            const teams = await TeamService.getUserTeams(user.uid);
            setUserTeams(teams);
          } catch (error) {
            console.error('Error fetching user teams:', error);
          }
        }
        
        // Convert timestamps and calculate days left
        const createdAt = data.createdAt ? new Date(data.createdAt.seconds * 1000) : new Date();
        const deadlineDate = data.deadline ? new Date(data.deadline) : null;
        
        // Calculate days left till deadline
        const today = new Date();
        const daysLeft = deadlineDate 
          ? Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          : null;
        
        // Format the challenge data
        const challengeData = {
          id: challengeSnap.id,
          title: data.title || t('common.marketing.unnamedChallenge', 'Unnamed Challenge'),
          organizer: data.companyInfo?.name || t('common.marketing.unknownOrganization', 'Unknown Organization'),
          organizerLogo: data.companyInfo?.logoUrl || null,
          organizerWebsite: data.companyInfo?.website || null,
          prize: data.prize || '', // non-monetary prize text; empty when none
          prizeDistribution: data.prizeDistribution || {},
          total_prize: data.total_prize || 0,
          currency: data.currency,
          participants: data.participants || 0,
          daysLeft: daysLeft,
          image: data.coverImageUrl || "/placeholder.svg",
          category: data.categories && data.categories.length ? data.categories[0] : t('common.challenges.uncategorized', 'Uncategorized'),
          categories: data.categories || [],
          featured: data.featured || false,
          deadline: data.deadline || null,
          description: data.description || '',
          skills: data.skills || [],
          requirements: data.requirements || '',
          evaluationCriteria: data.evaluationCriteria || '',
          timeline: data.timeline || [],
          judges: data.judges || [],
          resources: data.resources || [],
          faq: data.faq || [],
          allowTeams: data.allowTeams || false,
          maxTeamSize: data.maxTeamSize || 1,
          createdAt: createdAt,
          status: data.status || 'active',
          termsAndConditions: data.termsAndConditions || '',
          organizationId: data.organizationId || null,
          scoresReleased: data.scoresReleased || false,
          scoresReleasedAt: data.scoresReleasedAt ? new Date(data.scoresReleasedAt.seconds * 1000) : null,
          awards: data.awards || null,
          visibility: data.visibility || 'public',
        };
        
        // Enrich awards with projectId by looking up submissions
        if (challengeData.awards) {
          const allAwardEntries = [
            challengeData.awards.first,
            challengeData.awards.second,
            challengeData.awards.third,
            ...(challengeData.awards.specialAwards || [])
          ].filter(a => a && a.submissionId && !a.projectId);

          if (allAwardEntries.length > 0) {
            const submissionIds = [...new Set(allAwardEntries.map(a => a.submissionId))];
            const projectIdMap: Record<string, string> = {};

            for (const subId of submissionIds) {
              try {
                const subSnap = await getDoc(doc(db, 'submissions', subId));
                if (subSnap.exists()) {
                  const subData = subSnap.data();
                  if (subData.projectId) {
                    projectIdMap[subId] = subData.projectId;
                  }
                }
              } catch (e) {
                // Silently skip if submission not found
              }
            }

            const enrichAward = (award: any) => {
              if (award && award.submissionId && !award.projectId && projectIdMap[award.submissionId]) {
                award.projectId = projectIdMap[award.submissionId];
              }
            };
            enrichAward(challengeData.awards.first);
            enrichAward(challengeData.awards.second);
            enrichAward(challengeData.awards.third);
            (challengeData.awards.specialAwards || []).forEach(enrichAward);
          }
        }

        setChallenge(challengeData);
        
        // Fetch related challenges (same category)
        if (challengeData.categories && challengeData.categories.length) {
          const primaryCategory = challengeData.categories[0];
          const relatedRef = collection(db, 'challenges');
          const relatedQuery = query(
            relatedRef,
            where('visibility', '==', 'public'),
            where('status', 'in', ['active', 'judging', 'completed']),
            where('categories', 'array-contains', primaryCategory)
          );
          
          const relatedSnap = await getDocs(relatedQuery);
          const relatedList = [];
          
          relatedSnap.forEach(doc => {
            if (doc.id !== id) { // Don't include the current challenge
              const relData = doc.data();
              relatedList.push({
                id: doc.id,
                title: relData.title,
                image: relData.coverImageUrl || "/placeholder.svg",
                organizer: relData.companyInfo?.name || 'Unknown',
                prize: relData.total_prize ? formatCurrency(relData.total_prize, relData.currency) : t('common.marketing.noPrize', 'No prize')
              });
            }
          });
          
          setRelatedChallenges(relatedList.slice(0, 3)); // Only take the first 3
        }
      } catch (error) {
        console.error("Error fetching challenge:", error);
        toast.error(t('common.challengeView.errorLoading', 'Error loading challenge'));
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchChallenge();
  }, [id, navigate, t, user, authLoading]);

const handleAddChallenge = async (challengeId) => {
  try {
    setIsJoining(true);
    
    // Check if user is logged in
    if (!user) {
      toast.error(t('common.challengeView.loginRequired', 'You need to be logged in to join a challenge'));
      navigate('/signin?redirect=' + encodeURIComponent(`/challenge/${id}`));
      return;
    }
    
    // Get user profile to check role
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.data();
    
    if (!userData || userData.user_type !== 'participant') {
      toast.error(t('common.challengeView.participantsOnly', 'Only participants can join challenges'));
      navigate('/signup');
      return;
    }

    if (challenge?.status === 'completed' || challenge?.status === 'archived') {
      toast.error(t('common.challengeView.challengeClosed', 'This challenge is no longer accepting participants'));
      return;
    }

    // Private challenges require an invitation to join
    if (challenge?.visibility === 'private' && !hasInvitation) {
      const invRef = doc(db, 'challenges', challengeId, 'invitations', user.uid);
      const invSnap = await getDoc(invRef);
      if (!invSnap.exists()) {
        toast.error(t('common.challengeView.invitationRequired', 'You need an invitation to join this private challenge'));
        return;
      }
      setHasInvitation(true);
    }
    
    // Check if user already joined this specific challenge
    const userChallengeRef = doc(db, 'users', user.uid, 'challenges', challengeId);
    const userChallengeSnap = await getDoc(userChallengeRef);
    
    if (userChallengeSnap.exists()) {
      toast.info(t('common.challengeView.alreadyJoined', 'You have already joined this challenge'));
      // Navigate to appropriate dashboard based on user role
      if (user?.userType === 'partner') {
        navigate('/partner/dashboard');
      } else if (user?.userType === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
      return;
    }
    
    // Add user's challenge to their profile (no submission doc created yet)
    await setDoc(userChallengeRef, {
      challengeId: challengeId,
      joinedAt: new Date(),
      status: 'in-progress'
    });

    // Post-join updates are best-effort -- don't block the success flow
    try {
      const userStatsRef = doc(db, 'stats', user.uid);
      await setDoc(userStatsRef, {
        'activeChallenges.activeChallengeIds': arrayUnion(challengeId)
      }, { merge: true });
    } catch (e) { console.error("Failed to update user stats:", e); }

    try {
      const challengeRef = doc(db, 'challenges', challengeId);
      await updateDoc(challengeRef, { participants: increment(1) });
    } catch (e) { console.error("Failed to increment participant count:", e); }

    if (challenge?.organizationId) {
      try {
        const orgStatsRef = doc(db, 'stats', `org_${challenge.organizationId}`);
        await setDoc(orgStatsRef, {
          'totalParticipants.participantIds': arrayUnion(user.uid)
        }, { merge: true });
      } catch (e) { console.error("Failed to update org stats:", e); }
    }

    if (challenge?.visibility === 'private') {
      try {
        const invRef = doc(db, 'challenges', challengeId, 'invitations', user.uid);
        await updateDoc(invRef, { status: 'accepted' });
        const userInvRef = doc(db, 'users', user.uid, 'invitations', `challenge_${challengeId}`);
        await updateDoc(userInvRef, { status: 'accepted' });
      } catch (e) { console.error("Failed to update invitation status:", e); }
    }

    try {
      await pointsFunction({
        eventType: 'challenge_join',
        challengeId,
        userId: user.uid,
      });
    } catch (e) { console.error('Failed to award challenge join XP:', e); }
    
    toast.success(t('common.challengeView.joinSuccess', 'Challenge added to your dashboard successfully!'));
    if (user?.userType === 'partner') {
      navigate('/partner/dashboard');
    } else if (user?.userType === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  } catch (error) {
    console.error("Error joining challenge:", error);
    toast.error(t('common.challengeView.joinError', 'Error joining challenge') + ': ' + error.message);
  } finally {
    setIsJoining(false);
  }
};

const handleJoinAsTeam = async (teamId: string) => {
  try {
    setIsJoining(true);

    if (challenge?.status === 'completed' || challenge?.status === 'archived') {
      toast.error(t('common.challengeView.challengeClosed', 'This challenge is no longer accepting participants'));
      return;
    }
    
    // Check if team can join (size limits, etc.)
    const team = await TeamService.getTeam(teamId);
    if (!team || team.currentMembers >= team.maxMembers) {
      toast.error(t('common.challengeView.teamFull', 'Team is full or unavailable'));
      return;
    }
    
    // Create team challenge participation
    await TeamService.joinChallengeAsTeam(teamId, id!);
    
    toast.success(t('common.challengeView.teamJoinSuccess', 'Team joined challenge successfully!'));
    setShowTeamJoinModal(false);
    
    // Navigate to dashboard
    navigate('/dashboard');
  } catch (error) {
    console.error('Error joining challenge as team:', error);
    toast.error(t('common.challengeView.teamJoinError', 'Failed to join challenge as team'));
  } finally {
    setIsJoining(false);
  }
};

  if (isLoading) {
    return (
      <SitePage>
        <ChallengeSkeleton />
      </SitePage>
    );
  }

  if (accessDenied) {
    return (
      <SitePage>
        <Section width="narrow" className="pb-16 md:pb-24">
          <EmptyState
            icon={<Lock />}
            title={t('common.site.challenge.privateTitle', 'This challenge is private')}
            description={
              user
                ? t('common.challengeView.privateChallengeNoAccess', 'This challenge is private and requires an invitation to access. Contact the organizer to request access.')
                : t('common.challengeView.privateChallengeSignIn', 'This challenge is private. Please sign in to check if you have access.')
            }
            action={
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {!user && (
                  <PillButton onClick={() => navigate(`/signin?redirect=${encodeURIComponent(`/challenge/${id}`)}`)}>
                    {t('common.site.challenge.signIn', 'Sign in')}
                  </PillButton>
                )}
                <PillButton variant="outline" onClick={() => navigate('/challenges')}>
                  <ArrowLeft aria-hidden="true" />
                  {t('common.site.challenge.back', 'All challenges')}
                </PillButton>
              </div>
            }
          />
        </Section>
      </SitePage>
    );
  }

  if (!challenge) {
    return (
      <SitePage>
        <Section width="narrow" className="pb-16 md:pb-24">
          <EmptyState
            icon={<SearchX />}
            title={t('common.challengeView.challengeNotFound', 'Challenge not found')}
            description={t('common.challengeView.challengeNotFoundDesc', "The challenge you're looking for doesn't exist or has been removed.")}
            action={
              <PillButton variant="outline" onClick={() => navigate('/challenges')}>
                <ArrowLeft aria-hidden="true" />
                {t('common.site.challenge.back', 'All challenges')}
              </PillButton>
            }
          />
        </Section>
      </SitePage>
    );
  }

  // Presentation-only values derived from the loaded record. The conditions are the ones the
  // buttons have always used; they are named here so the side card and the phone bar share them.
  const hasCover = Boolean(challenge.image) && challenge.image !== '/placeholder.svg';
  const deadlineDate = challenge.deadline && isValid(new Date(challenge.deadline)) ? new Date(challenge.deadline) : null;
  const canJoin =
    !alreadyJoined &&
    (!user || user.userType === 'participant') &&
    challenge.status !== 'completed' &&
    challenge.status !== 'archived' &&
    (challenge.daysLeft === null || challenge.daysLeft > 0);
  const canJoinAsTeam = canJoin && user && userTeams.length > 0 && challenge.allowTeams;
  const prizeLabel =
    challenge.total_prize > 0
      ? formatCurrency(challenge.total_prize, challenge.currency)
      : challenge.prize || t('common.marketing.noPrize', 'No prize');
  const daysLeftWord =
    challenge.daysLeft === 1
      ? t('common.site.challenge.dayLeft', 'day left')
      : t('common.site.challenge.daysLeft', 'days left');
  const countdownLabel =
    challenge.daysLeft === null
      ? t('common.challengeView.noDeadline', 'No deadline')
      : challenge.daysLeft > 0
        ? `${challenge.daysLeft} ${daysLeftWord}`
        : t('common.challengeView.challengeEnded', 'Challenge ended');

  const statusTag: { tone: 'neutral' | 'success' | 'warning'; label: string } =
    challenge.status === 'active'
      ? challenge.daysLeft !== null && challenge.daysLeft <= 0
        ? { tone: 'neutral', label: t('common.site.challenge.statusClosed', 'Closed') }
        : { tone: 'success', label: t('common.site.challenge.statusOpen', 'Open') }
      : challenge.status === 'judging'
        ? { tone: 'warning', label: t('common.site.challenge.statusJudging', 'Judging') }
        : challenge.status === 'completed'
          ? { tone: 'neutral', label: t('common.site.challenge.statusCompleted', 'Completed') }
          : challenge.status === 'archived'
            ? { tone: 'neutral', label: t('common.site.challenge.statusArchived', 'Archived') }
            : { tone: 'neutral', label: String(challenge.status) };

  const tabs = [
    { value: 'overview', label: t('common.challengeView.overview', 'Overview'), controls: 'challenge-panel' },
    { value: 'details', label: t('common.challengeView.details', 'Details'), controls: 'challenge-panel' },
    { value: 'timeline', label: t('common.challengeView.timeline', 'Timeline'), controls: 'challenge-panel' },
    { value: 'prizes', label: t('common.challengeView.prizes', 'Prizes'), controls: 'challenge-panel' },
    { value: 'resources', label: t('common.challengeView.resources', 'Resources'), controls: 'challenge-panel' },
    ...(challenge.scoresReleased
      ? [{
          value: 'winners',
          label: (
            <>
              <Trophy aria-hidden="true" />
              {t('common.challengeView.winners', 'Winners')}
            </>
          ),
          controls: 'challenge-panel',
        }]
      : []),
  ];

  const podium = challenge.awards
    ? [
        { place: 1, rank: t('common.site.challenge.rank1', '1st'), award: challenge.awards.first },
        { place: 2, rank: t('common.site.challenge.rank2', '2nd'), award: challenge.awards.second },
        { place: 3, rank: t('common.site.challenge.rank3', '3rd'), award: challenge.awards.third },
      ].filter((entry) => entry.award)
    : [];

  const prizeTiers = [
    { label: t('common.site.challenge.firstPlace', '1st place'), amount: challenge.prizeDistribution?.first, first: true },
    { label: t('common.site.challenge.secondPlace', '2nd place'), amount: challenge.prizeDistribution?.second, first: false },
    { label: t('common.site.challenge.thirdPlace', '3rd place'), amount: challenge.prizeDistribution?.third, first: false },
  ].filter((tier) => tier.amount > 0);

  const lastPhaseEnd =
    challenge.timeline.length > 0 &&
    challenge.timeline[challenge.timeline.length - 1].endDate &&
    isValid(new Date(challenge.timeline[challenge.timeline.length - 1].endDate))
      ? new Date(challenge.timeline[challenge.timeline.length - 1].endDate)
      : null;

  const hasDetails =
    Boolean(challenge.requirements) ||
    Boolean(challenge.evaluationCriteria) ||
    (challenge.judges && challenge.judges.length > 0) ||
    Boolean(challenge.termsAndConditions);

  return (
    <SitePage>
      <div className="relative">
        {/* Header */}
        <Section flush className="pt-4 md:pt-6">
          <PillButton variant="ghost" size="sm" className="-ml-3 mb-3 h-10" onClick={() => navigate('/challenges')}>
            <ArrowLeft aria-hidden="true" />
            {t('common.site.challenge.back', 'All challenges')}
          </PillButton>

          <Panel>
            <div className="p-6 md:p-10">
              <div className={cn(hasCover && 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center lg:gap-10')}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusTag tone={statusTag.tone}>{statusTag.label}</StatusTag>
                    {challenge.featured && <StatusTag tone="accent">{t('common.site.challenge.featured', 'Featured')}</StatusTag>}
                    {challenge.categories.map((category) => (
                      <StatusTag key={category} className="max-w-full">
                        <span className="truncate">{category}</span>
                      </StatusTag>
                    ))}
                  </div>

                  <Heading level={1} className="mt-5 max-w-4xl !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] [overflow-wrap:anywhere]">
                    {challenge.title}
                  </Heading>

                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-site-hairline bg-site-sunken text-sm font-semibold text-site-ink">
                      {challenge.organizerLogo ? (
                        <img src={challenge.organizerLogo} alt="" className="size-full object-contain" />
                      ) : (
                        <span aria-hidden="true">{challenge.organizer.charAt(0)}</span>
                      )}
                    </div>
                    <p className="min-w-0 text-[15px] leading-6 text-site-body [overflow-wrap:anywhere]">
                      {t('common.challengeView.organizedBy', 'Organized by')}{' '}
                      <span className="font-medium text-site-ink">{challenge.organizer}</span>
                    </p>
                  </div>
                </div>
                {hasCover && (
                  <div className="order-first aspect-[16/9] overflow-hidden rounded-field border border-site-hairline bg-site-sunken lg:order-none lg:rounded-card">
                    <img src={challenge.image} alt="" className="size-full object-cover" />
                  </div>
                )}
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-site-hairline pt-6 md:grid-cols-4 md:pt-8">
                <Fact label={t('common.challengeView.prize', 'Prize')}>{prizeLabel}</Fact>
                <Fact label={t('common.challengeView.deadline', 'Deadline')}>
                  {deadlineDate ? format(deadlineDate, 'MMM d, yyyy') : t('common.challengeView.noDeadline', 'No deadline')}
                </Fact>
                <Fact label={t('common.site.challenge.participants', 'Participants')}>{challenge.participants}</Fact>
                <Fact label={t('common.site.challenge.teamSize', 'Team size')}>
                  {challenge.allowTeams
                    ? `${t('common.site.challenge.upTo', 'Up to')} ${challenge.maxTeamSize}`
                    : t('common.site.challenge.individual', 'Individual')}
                </Fact>
              </dl>
            </div>
          </Panel>
        </Section>

        {/* Winners announcement */}
        {challenge.scoresReleased && challenge.awards && (
          <Section flush className="mt-6">
            <SiteCard>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-site-accent text-site-on-accent" aria-hidden="true">
                    <Trophy className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="site-h4">{t('common.site.challenge.winnersAnnounced', 'Winners announced')}</h2>
                    <p className="mt-1 text-sm text-site-body">{t('common.challengeView.resultsAvailable', 'Results are now available for this challenge')}</p>
                  </div>
                </div>
                <PillButton variant="outline" className="shrink-0" onClick={() => setActiveTab('winners')}>
                  {t('common.site.challenge.viewWinners', 'View winners')}
                </PillButton>
              </div>

              {podium.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-site-hairline pt-6">
                  {podium.map(({ place, award }) => {
                    const chipClass =
                      'inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-site-hairline bg-site-sunken py-1 pl-1.5 pr-4 text-left text-sm font-medium text-site-ink';
                    const inner = (
                      <>
                        <span className="site-mono flex size-7 shrink-0 items-center justify-center rounded-full bg-site-card text-[11px] text-site-ink">{place}</span>
                        <span className="min-w-0 truncate">{award.projectTitle}</span>
                        {award.projectId && <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />}
                      </>
                    );
                    return award.projectId ? (
                      <button
                        key={place}
                        type="button"
                        className={cn(chipClass, 'transition-colors duration-150 hover:border-site-ink/30')}
                        onClick={() => award.projectId && navigate(`/p/${award.projectId}`)}
                      >
                        {inner}
                      </button>
                    ) : (
                      <div key={place} className={chipClass}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              )}
            </SiteCard>
          </Section>
        )}

        {/* Main content */}
        <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
            <div className="min-w-0 space-y-6">
              <PillTabs
                label={t('common.site.challenge.sections', 'Challenge sections')}
                tabs={tabs}
                value={activeTab}
                onChange={setActiveTab}
              />

              <div id="challenge-panel" role="tabpanel" className="space-y-6">
                {activeTab === 'overview' && (
                  <>
                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.challengeView.overview', 'Overview')}</h2>
                      <Prose text={challenge.description} className="mt-5" />
                    </SiteCard>

                    {challenge.skills.length > 0 && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.skills', 'Skills needed')}</h2>
                        <ul className="mt-5 flex flex-wrap gap-2">
                          {challenge.skills.map((skill) => (
                            <li
                              key={skill}
                              className="max-w-full truncate rounded-full border border-site-hairline bg-site-sunken px-3.5 py-1.5 text-sm text-site-ink"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </SiteCard>
                    )}
                  </>
                )}

                {activeTab === 'details' && (
                  <>
                    {challenge.requirements && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.challengeView.requirements', 'Requirements')}</h2>
                        <Prose text={challenge.requirements} className="mt-5" />
                      </SiteCard>
                    )}

                    {challenge.evaluationCriteria && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.criteria', 'Evaluation criteria')}</h2>
                        <Prose text={challenge.evaluationCriteria} className="mt-5" />
                      </SiteCard>
                    )}

                    {challenge.judges && challenge.judges.length > 0 && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.challengeView.judges', 'Judges')}</h2>
                        <ul className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                          {challenge.judges.map((judge, index) => (
                            <li key={index} className="flex items-start gap-3 border-t border-site-hairline py-4">
                              <span
                                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-site-sunken text-sm font-semibold text-site-ink"
                                aria-hidden="true"
                              >
                                {judge.name ? judge.name.charAt(0) : '?'}
                              </span>
                              <div className="min-w-0 break-words">
                                <p className="font-medium text-site-ink">{judge.name || t('common.site.challenge.unknownJudge', 'Unnamed judge')}</p>
                                {judge.title && <p className="text-sm text-site-body">{judge.title}</p>}
                                {judge.organization && <p className="mt-0.5 text-sm text-site-body">{judge.organization}</p>}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </SiteCard>
                    )}

                    {challenge.termsAndConditions && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.terms', 'Terms and conditions')}</h2>
                        <Prose text={challenge.termsAndConditions} className="mt-5" />
                      </SiteCard>
                    )}

                    {!hasDetails && (
                      <SiteCard as="section">
                        <p className="text-site-body">{t('common.site.challenge.noDetails', 'The organizer has not added requirements or criteria yet.')}</p>
                      </SiteCard>
                    )}
                  </>
                )}

                {activeTab === 'timeline' && (
                  <>
                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.challengeView.timeline', 'Timeline')}</h2>

                      {challenge.timeline && challenge.timeline.length > 0 ? (
                        <ol className="ml-1.5 mt-6 border-l border-site-hairline">
                          <TimelineItem
                            strong
                            date={
                              challenge.createdAt && isValid(challenge.createdAt)
                                ? format(challenge.createdAt, 'MMMM d, yyyy')
                                : t('common.challengeView.dateNotAvailable', 'Date not available')
                            }
                            title={t('common.site.challenge.launch', 'Challenge launch')}
                          />
                          {challenge.timeline.map((phase, index) => (
                            <TimelineItem
                              key={index}
                              date={
                                phase.startDate && phase.endDate
                                  ? isValid(new Date(phase.startDate)) && isValid(new Date(phase.endDate))
                                    ? `${format(new Date(phase.startDate), 'MMM d')} - ${format(new Date(phase.endDate), 'MMM d, yyyy')}`
                                    : t('common.challengeView.dateRangeNotAvailable', 'Date range not available')
                                  : null
                              }
                              title={phase.phase}
                            />
                          ))}
                          <TimelineItem
                            strong
                            date={
                              lastPhaseEnd
                                ? `${t('common.site.challenge.after', 'After')} ${format(lastPhaseEnd, 'MMMM d, yyyy')}`
                                : t('common.challengeView.dateTbd', 'Date to be determined')
                            }
                            title={t('common.site.challenge.winnersStep', 'Winners announced')}
                          />
                        </ol>
                      ) : (
                        <p className="mt-5 text-site-body">{t('common.challengeView.noTimeline', 'No detailed timeline provided for this challenge.')}</p>
                      )}
                    </SiteCard>

                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.site.challenge.importantDates', 'Important dates')}</h2>
                      <dl className="mt-5">
                        <DateRow label={t('common.site.challenge.submissionDeadline', 'Submission deadline')}>
                          {deadlineDate ? format(deadlineDate, 'MMMM d, yyyy') : t('common.challengeView.notSpecified', 'Not specified')}
                        </DateRow>
                        {challenge.timeline && challenge.timeline.map((phase, index) => (
                          <DateRow key={index} label={phase.phase}>
                            {phase.startDate && phase.endDate && isValid(new Date(phase.startDate)) && isValid(new Date(phase.endDate))
                              ? `${format(new Date(phase.startDate), 'MMM d')} - ${format(new Date(phase.endDate), 'MMM d, yyyy')}`
                              : t('common.challengeView.dateTbdShort', 'Date TBD')}
                          </DateRow>
                        ))}
                      </dl>
                    </SiteCard>
                  </>
                )}

                {activeTab === 'prizes' && (
                  <>
                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.challengeView.prizes', 'Prizes')}</h2>
                      <MonoLabel as="p" className="mt-6">{t('common.site.challenge.prizePool', 'Total prize pool')}</MonoLabel>
                      <p className="site-h2 mt-2 tabular-nums [overflow-wrap:anywhere]">
                        {challenge.total_prize > 0
                          ? formatCurrency(challenge.total_prize, challenge.currency)
                          : t('common.site.challenge.noCashPrize', 'No cash prize')}
                      </p>

                      {/* Prize tiers (only tiers with a configured amount) */}
                      {prizeTiers.length > 0 && (
                        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {prizeTiers.map((tier) => (
                            <li key={tier.label} className="rounded-field bg-site-sunken p-5">
                              <div
                                className={cn(
                                  'flex size-10 items-center justify-center rounded-full',
                                  tier.first ? 'bg-site-accent text-site-on-accent' : 'bg-site-card text-site-ink',
                                )}
                                aria-hidden="true"
                              >
                                {tier.first ? <Trophy className="size-4" /> : <Award className="size-4" />}
                              </div>
                              <MonoLabel as="p" className="mt-5">{tier.label}</MonoLabel>
                              <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-site-ink [overflow-wrap:anywhere]">
                                {formatCurrency(tier.amount, challenge.currency)}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-8 border-t border-site-hairline pt-6">
                        <h3 className="font-semibold text-site-ink">{t('common.challengeView.howPrizesAwarded', 'How prizes are awarded')}</h3>
                        <p className="mt-2 max-w-[65ch] leading-7 text-site-body text-pretty">
                          {t('common.challengeView.prizesDistributed', 'Winners will be selected based on the evaluation criteria. Prizes will be distributed within 30 days of the winners announcement.')}
                        </p>
                      </div>
                    </SiteCard>

                    {/* Additional prizes */}
                    {challenge.prizeDistribution?.additional && challenge.prizeDistribution.additional.length > 0 && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.specialPrizes', 'Special prizes')}</h2>
                        <ul className="mt-5">
                          {challenge.prizeDistribution.additional.map((prize, index) => (
                            <li key={index} className="flex items-center justify-between gap-4 border-t border-site-hairline py-4">
                              <span className="flex min-w-0 items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-site-sunken text-site-ink" aria-hidden="true">
                                  <Award className="size-4" />
                                </span>
                                <span className="min-w-0 break-words font-medium text-site-ink">
                                  {prize.name || t('common.site.challenge.specialPrize', 'Special prize')}
                                </span>
                              </span>
                              <span className="shrink-0 text-lg font-semibold tabular-nums text-site-ink">
                                {formatCurrency(Number(prize.amount || 0), challenge.currency)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </SiteCard>
                    )}

                    {/* Non-monetary benefits */}
                    {challenge.prize && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.opportunities', 'Additional opportunities')}</h2>
                        <div className="mt-5 flex items-start gap-3">
                          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-site-success/10 text-site-success" aria-hidden="true">
                            <Check className="size-3.5" />
                          </span>
                          <p className="min-w-0 max-w-[65ch] break-words leading-7 text-site-body text-pretty">{challenge.prize}</p>
                        </div>
                      </SiteCard>
                    )}
                  </>
                )}

                {activeTab === 'resources' && (
                  <>
                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.challengeView.resources', 'Resources')}</h2>

                      {challenge.resources && challenge.resources.length > 0 ? (
                        <ul className="mt-5">
                          {challenge.resources.map((resource, index) => (
                            <li key={index} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-site-hairline py-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-site-sunken text-site-ink" aria-hidden="true">
                                  {resource.type === 'link' ? (
                                    <Link2 className="size-4" />
                                  ) : resource.type === 'api' ? (
                                    <Copy className="size-4" />
                                  ) : (
                                    <Download className="size-4" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="break-words font-medium text-site-ink">{resource.title}</p>
                                  <p className="text-sm text-site-body">
                                    {resource.type === 'link' ? t('common.challengeView.externalLink', 'External link') : t('common.challengeView.apiKey', 'API key')}
                                  </p>
                                </div>
                              </div>
                              {resource.type === 'link' && (
                                <PillButton variant="outline" size="sm" className="h-10" onClick={() => openExternal(resource.link)}>
                                  {t('common.challengeView.visit', 'Visit')}
                                </PillButton>
                              )}
                              {resource.type === 'api' && (
                                <PillButton
                                  variant="outline"
                                  size="sm"
                                  className="h-10"
                                  onClick={() => {
                                    copyToClipboard(resource.link);
                                    toast.success(t('common.challengeView.apiKeyCopied', 'API Key copied to clipboard'));
                                  }}
                                >
                                  {t('common.site.challenge.copyKey', 'Copy key')}
                                </PillButton>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-5 text-site-body">{t('common.challengeView.noResources', 'No resources have been provided for this challenge.')}</p>
                      )}
                    </SiteCard>

                    {challenge.faq && challenge.faq.length > 0 && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.faq', 'Questions and answers')}</h2>
                        <SiteFAQ
                          className="mt-5 [overflow-wrap:anywhere]"
                          items={challenge.faq.map((item) => ({
                            q: item.question,
                            a: <span className="whitespace-pre-line">{item.answer}</span>,
                          }))}
                        />
                      </SiteCard>
                    )}

                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.site.challenge.needHelp', 'Need help?')}</h2>
                      <p className="mt-3 max-w-[65ch] leading-7 text-site-body text-pretty">
                        {t('common.site.challenge.needHelpBody', 'Ask the organizer about the brief, or contact GenLink support for help with your account.')}
                      </p>
                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <PillButton
                          variant="outline"
                          onClick={() => openExternal(challenge.organizerWebsite)}
                          disabled={!safeExternalUrl(challenge.organizerWebsite)}
                        >
                          <Globe aria-hidden="true" />
                          {t('common.site.challenge.organizerSite', 'Organizer website')}
                        </PillButton>
                        <PillButton variant="subtle" onClick={() => navigate('/help')}>
                          {t('common.site.challenge.contactSupport', 'Contact support')}
                        </PillButton>
                      </div>
                    </SiteCard>

                    {relatedChallenges.length > 0 && (
                      <section>
                        <h2 className="site-h4">{t('common.site.challenge.similar', 'Similar challenges')}</h2>
                        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                          {relatedChallenges.map((related) => (
                            <li key={related.id} className="min-w-0">
                              <button
                                type="button"
                                className="block w-full overflow-hidden rounded-card border border-site-hairline bg-site-card text-left text-site-ink shadow-site transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-site-ink/20 hover:shadow-site-lg motion-reduce:hover:translate-y-0"
                                onClick={() => navigate(`/challenge/${related.id}`)}
                              >
                                <span className="block aspect-[16/9] bg-site-sunken">
                                  <img src={related.image} alt="" className="size-full object-cover" />
                                </span>
                                <span className="block p-4">
                                  <span className="line-clamp-2 block font-medium leading-5 text-site-ink [overflow-wrap:anywhere]">{related.title}</span>
                                  <span className="mt-1.5 block truncate text-sm text-site-body">{related.organizer}</span>
                                  <span className="mt-2 block truncate text-sm font-medium tabular-nums text-site-ink">{related.prize}</span>
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
                )}

                {/* Winners: only shown when scores are released */}
                {activeTab === 'winners' && challenge.scoresReleased && challenge.awards && (
                  <>
                    <SiteCard as="section">
                      <h2 className="site-h4">{t('common.site.challenge.winnersTitle', 'Challenge winners')}</h2>

                      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
                        {challenge.scoresReleasedAt && (
                          <Fact label={t('common.site.challenge.resultsDate', 'Results announced')}>
                            {format(challenge.scoresReleasedAt, 'MMM d, yyyy')}
                          </Fact>
                        )}
                        <Fact label={t('common.site.challenge.prizePool', 'Total prize pool')}>
                          {formatCurrency(challenge.total_prize || 0, challenge.currency)}
                        </Fact>
                        <Fact label={t('common.site.challenge.participants', 'Participants')}>{challenge.participants}</Fact>
                      </dl>

                      {podium.length > 0 && (
                        <ul className="mt-8">
                          {podium.map(({ place, rank, award }) => {
                            const rowClass = 'flex w-full items-center gap-4 border-t border-site-hairline py-5 text-left';
                            const inner = (
                              <>
                                <span
                                  className={cn(
                                    'site-mono flex size-12 shrink-0 items-center justify-center rounded-full',
                                    place === 1 ? 'bg-site-accent text-site-on-accent' : 'bg-site-sunken text-site-ink',
                                  )}
                                >
                                  {rank}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-semibold text-site-ink [overflow-wrap:anywhere]">{award.projectTitle}</span>
                                  <span className="mt-1 flex items-center gap-1.5 text-sm text-site-body">
                                    {award.participantType === 'team' ? (
                                      <Users className="size-4 shrink-0" aria-hidden="true" />
                                    ) : (
                                      <User className="size-4 shrink-0" aria-hidden="true" />
                                    )}
                                    <span className="min-w-0 truncate">{award.participantName || t('common.site.challenge.anonymous', 'Anonymous')}</span>
                                  </span>
                                </span>
                                <span className="flex shrink-0 flex-col items-end gap-1.5">
                                  {award.score != null && (
                                    <StatusTag>
                                      <Star className="size-3 fill-current" aria-hidden="true" />
                                      {award.score}/100
                                    </StatusTag>
                                  )}
                                  <span className="text-lg font-semibold tabular-nums text-site-ink">
                                    {formatCurrency(award.prize || 0, challenge.currency)}
                                  </span>
                                </span>
                                {award.projectId && <ArrowRight className="size-4 shrink-0 text-site-body" aria-hidden="true" />}
                              </>
                            );
                            return (
                              <li key={place}>
                                {award.projectId ? (
                                  <button
                                    type="button"
                                    className={cn(rowClass, 'transition-colors duration-150 hover:bg-site-ink/[0.03]')}
                                    onClick={() => award.projectId && navigate(`/p/${award.projectId}`)}
                                  >
                                    {inner}
                                  </button>
                                ) : (
                                  <div className={rowClass}>{inner}</div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      <p className="mt-2 border-t border-site-hairline pt-6 text-sm leading-6 text-site-body text-pretty">
                        {t('common.challengeView.congratulations', 'Congratulations to all winners! Prize distribution will be completed within 30 days.')}
                      </p>
                    </SiteCard>

                    {/* Special awards */}
                    {challenge.awards.specialAwards && challenge.awards.specialAwards.length > 0 && (
                      <SiteCard as="section">
                        <h2 className="site-h4">{t('common.site.challenge.specialAwards', 'Special awards')}</h2>
                        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {challenge.awards.specialAwards.map((award: any, index: number) => {
                            const cardClass = 'block h-full w-full rounded-field bg-site-sunken p-5 text-left';
                            const inner = (
                              <>
                                <span className="flex items-center justify-between gap-3">
                                  <MonoLabel className="flex min-w-0 items-center gap-2">
                                    <Award className="size-4 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{award.awardName}</span>
                                  </MonoLabel>
                                  {award.projectId && <ArrowRight className="size-4 shrink-0 text-site-body" aria-hidden="true" />}
                                </span>
                                <span className="mt-4 block font-semibold text-site-ink [overflow-wrap:anywhere]">{award.projectTitle}</span>
                                <span className="mt-1 flex items-center gap-1.5 text-sm text-site-body">
                                  {award.participantType === 'team' ? (
                                    <Users className="size-3.5 shrink-0" aria-hidden="true" />
                                  ) : (
                                    <User className="size-3.5 shrink-0" aria-hidden="true" />
                                  )}
                                  <span className="min-w-0 truncate">{award.participantName || t('common.site.challenge.anonymous', 'Anonymous')}</span>
                                </span>
                                <span className="mt-3 block text-lg font-semibold tabular-nums text-site-ink">
                                  {formatCurrency(award.prize || 0, challenge.currency)}
                                </span>
                              </>
                            );
                            return (
                              <li key={index}>
                                {award.projectId ? (
                                  <button
                                    type="button"
                                    className={cn(cardClass, 'transition-colors duration-150 hover:bg-site-ink/[0.08]')}
                                    onClick={() => award.projectId && navigate(`/p/${award.projectId}`)}
                                  >
                                    {inner}
                                  </button>
                                ) : (
                                  <div className={cardClass}>{inner}</div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </SiteCard>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Action card: first on phones, sticky beside the content on desktop */}
            <aside className="order-first min-w-0 lg:sticky lg:top-24 lg:order-none lg:self-start">
              <SiteCard>
                <MonoLabel as="p">{t('common.site.challenge.timeLeft', 'Time left')}</MonoLabel>
                {challenge.daysLeft !== null && challenge.daysLeft > 0 ? (
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="site-h2 tabular-nums">{challenge.daysLeft}</span>
                    <span className="text-site-body">{daysLeftWord}</span>
                  </p>
                ) : (
                  <p className="site-h3 mt-2">{countdownLabel}</p>
                )}
                {deadlineDate && (
                  <p className="mt-3 text-sm leading-6 text-site-body tabular-nums">
                    {t('common.site.challenge.submissionDeadline', 'Submission deadline')}: {' '}
                    <span className="font-medium text-site-ink">{format(deadlineDate, 'MMMM d, yyyy')}</span>
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-3">
                  {alreadyJoined ? (
                    <p className="flex h-12 items-center justify-center gap-2 rounded-full bg-site-success/10 font-medium text-site-success">
                      <Star className="size-4" aria-hidden="true" />
                      {t('common.challengeView.joined', 'Joined')}
                    </p>
                  ) : canJoin ? (
                    <>
                      {/* On phones this action lives in the bar pinned to the bottom of the page. */}
                      <PillButton
                        size="lg"
                        className="hidden w-full lg:inline-flex"
                        onClick={() => { handleAddChallenge(challenge.id); }}
                        loading={isJoining}
                      >
                        {t('common.site.challenge.join', 'Join challenge')}
                      </PillButton>
                      {canJoinAsTeam && (
                        <PillButton
                          variant="outline"
                          size="lg"
                          className="w-full"
                          onClick={() => setShowTeamJoinModal(true)}
                          disabled={isJoining}
                        >
                          <UserPlus aria-hidden="true" />
                          {t('common.site.challenge.joinTeam', 'Join as team')}
                        </PillButton>
                      )}
                    </>
                  ) : null}
                  <PillButton
                    variant={canJoin ? 'subtle' : 'outline'}
                    size="lg"
                    className="w-full"
                    onClick={() => {
                      const url = `${window.location.origin}/challenge/${id}`;
                      copyToClipboard(url);
                      toast.success(t('common.challengeView.linkCopied', 'Challenge link copied to clipboard!'));
                    }}
                  >
                    <Share2 aria-hidden="true" />
                    {t('common.site.challenge.share', 'Copy link')}
                  </PillButton>
                </div>

                {canJoin && !user && (
                  <p className="mt-4 text-sm leading-6 text-site-body text-pretty">
                    {t('common.site.challenge.signInNote', 'You will be asked to sign in before you join.')}
                  </p>
                )}
              </SiteCard>
            </aside>
          </div>
        </Section>

        {/* Phone action bar: same handler and conditions as the join button in the side card */}
        {canJoin && (
          <div className="sticky bottom-0 z-30 border-t border-site-hairline bg-site-canvas px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium tabular-nums text-site-ink">{countdownLabel}</p>
                <p className="truncate text-sm text-site-body tabular-nums">{prizeLabel}</p>
              </div>
              <PillButton className="h-11 shrink-0" onClick={() => { handleAddChallenge(challenge.id); }} loading={isJoining}>
                {t('common.site.challenge.join', 'Join challenge')}
              </PillButton>
            </div>
          </div>
        )}
      </div>

      {/* Team join dialog */}
      {showTeamJoinModal && (
        // check-site-ignore: fixed dark scrim behind the dialog in both themes
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1012]/70 p-4">
          <DialogBox labelledBy="team-join-title" onClose={() => setShowTeamJoinModal(false)}>
            <h2 id="team-join-title" className="site-h4">
              {t('common.site.challenge.teamDialogTitle', 'Join as a team')}
            </h2>
            <p className="mt-2 text-site-body">
              {t('common.challengeView.joinAsTeamDesc', 'Select a team to join this challenge together.')}
            </p>

            <ul className="mt-6 space-y-3">
              {userTeams.map((team) => (
                <li key={team.id}>
                  <button
                    type="button"
                    aria-busy={isJoining || undefined}
                    className="flex w-full items-center justify-between gap-4 rounded-field border border-site-hairline p-4 text-left transition-colors duration-150 hover:border-site-ink/30 hover:bg-site-ink/[0.03]"
                    onClick={() => handleJoinAsTeam(team.id)}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-site-ink [overflow-wrap:anywhere]">{team.name}</span>
                      <span className="mt-0.5 block text-sm tabular-nums text-site-body">
                        {team.currentMembers}/{team.maxMembers} {t('common.challengeView.members', 'members')}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'inline-flex h-9 shrink-0 items-center rounded-full bg-site-accent px-4 text-sm font-medium text-site-on-accent',
                        isJoining && 'opacity-60',
                      )}
                    >
                      {isJoining ? t('common.challengeView.joining', 'Joining...') : t('common.challengeView.join', 'Join')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <PillButton variant="outline" className="mt-6 w-full" onClick={() => setShowTeamJoinModal(false)}>
              {t('common.challengeView.cancel', 'Cancel')}
            </PillButton>
          </DialogBox>
        </div>
      )}
    </SitePage>
  );
}

/**
 * The dialog surface: takes focus when it opens, keeps Tab inside, closes on Escape and hands
 * focus back to the control that opened it.
 */
function DialogBox({ labelledBy, onClose, children }: { labelledBy: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !ref.current) return;
      const focusable = ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === ref.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      opener?.focus();
    };
  }, []);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      tabIndex={-1}
      className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-card border border-site-hairline bg-site-card p-6 text-site-ink shadow-site-lg md:p-8"
    >
      {children}
    </div>
  );
}

/** Long text from the record: one paragraph per line, 16/28, never wider than 65 characters. */
function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('max-w-[65ch] space-y-4 text-base leading-7 text-site-body text-pretty [overflow-wrap:anywhere]', className)}>
      {String(text)
        .split('\n')
        .filter((paragraph) => paragraph.trim())
        .map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
    </div>
  );
}

/** Mono label over a value, for the key facts rows. */
function Fact({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <MonoLabel as="dt">{label}</MonoLabel>
      <dd className="mt-1.5 line-clamp-2 text-lg font-semibold leading-6 tabular-nums text-site-ink [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/** One step on the vertical hairline timeline. */
function TimelineItem({ date, title, strong = false }: { date: ReactNode; title: ReactNode; strong?: boolean }) {
  return (
    <li className="relative pb-7 pl-7 last:pb-0">
      <span
        className={cn(
          'absolute -left-[5px] top-1 size-[9px] rounded-full ring-4 ring-site-card',
          strong ? 'bg-site-ink' : 'border border-site-body bg-site-card',
        )}
        aria-hidden="true"
      />
      {date && <p className="site-mono tabular-nums text-site-body">{date}</p>}
      <p className="mt-1 font-medium text-site-ink [overflow-wrap:anywhere]">{title}</p>
    </li>
  );
}

/** Label and date on one hairline row. */
function DateRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-site-hairline py-3.5">
      <dt className="min-w-0 text-site-body [overflow-wrap:anywhere]">{label}</dt>
      <dd className="site-mono tabular-nums text-site-ink">{children}</dd>
    </div>
  );
}

// Skeleton loader: same header panel, tab row, content cards and side card as the loaded page
const ChallengeSkeleton = () => (
  <div role="status" aria-label="Loading">
    <Section flush className="pt-4 md:pt-6">
      <div className="mb-3 flex h-10 items-center">
        <Shimmer className="h-4 w-28" />
      </div>
      <Panel>
        <div className="p-6 md:p-10">
          <div className="flex gap-2">
            <Shimmer className="h-6 w-16 rounded-full" />
            <Shimmer className="h-6 w-24 rounded-full" />
          </div>
          <Shimmer className="mt-5 h-9 w-11/12 max-w-2xl md:h-12" />
          <Shimmer className="mt-3 h-9 w-2/3 max-w-md md:hidden" />
          <div className="mt-6 flex items-center gap-3">
            <Shimmer className="size-10 rounded-full" />
            <Shimmer className="h-4 w-48" />
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-site-hairline pt-6 md:grid-cols-4 md:pt-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Shimmer className="h-3 w-20" />
                <Shimmer className="mt-2.5 h-5 w-24" />
              </div>
            ))}
          </div>
        </div>
      </Panel>
    </Section>

    <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="min-w-0 space-y-6">
          <div className="flex gap-2 overflow-hidden py-1">
            {['w-24', 'w-20', 'w-24', 'w-20', 'w-28'].map((width, i) => (
              <Shimmer key={i} className={cn('h-10 shrink-0 rounded-full', width)} />
            ))}
          </div>
          <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
            <Shimmer className="h-6 w-32" />
            <div className="mt-6 max-w-[65ch] space-y-3">
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-3/4" />
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-5/6" />
              <Shimmer className="h-4 w-1/2" />
            </div>
          </div>
          <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
            <Shimmer className="h-6 w-36" />
            <div className="mt-5 flex flex-wrap gap-2">
              {['w-20', 'w-24', 'w-28', 'w-16', 'w-24'].map((width, i) => (
                <Shimmer key={i} className={cn('h-8 rounded-full', width)} />
              ))}
            </div>
          </div>
        </div>

        <div className="order-first min-w-0 lg:order-none">
          <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
            <Shimmer className="h-3 w-20" />
            <Shimmer className="mt-3 h-10 w-32" />
            <Shimmer className="mt-4 h-4 w-56 max-w-full" />
            <Shimmer className="mt-6 hidden h-12 w-full rounded-full lg:block" />
            <Shimmer className="mt-6 h-12 w-full rounded-full lg:mt-3" />
          </div>
        </div>
      </div>
    </Section>
  </div>
);
