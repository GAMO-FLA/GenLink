import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, ArrowRight, Trophy, Calendar, Users, Timer, Award, Clock, Link2, Download, Globe, Copy,
 BarChart2, Share2, BriefcaseBusiness, CalendarDays, Tag, UserPlus, User, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db, functions } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, setDoc, getDocs, updateDoc, increment, arrayUnion } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { format, isValid } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { TeamService } from '@/services/teamService';
import { Team } from '@/types/team';
import { formatCurrency } from '@/lib/currency';
import { copyToClipboard } from '@/lib/utils';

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Header />
      <ChallengeSkeleton />
    </div>
  );
  }

  if (accessDenied) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <Header />
        <div className="container mx-auto px-4 py-24 text-center max-w-lg">
          <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('common.challengeView.privateChallenge', 'Private Challenge')}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            {user
              ? t('common.challengeView.privateChallengeNoAccess', 'This challenge is private and requires an invitation to access. Contact the organizer to request access.')
              : t('common.challengeView.privateChallengeSignIn', 'This challenge is private. Please sign in to check if you have access.')}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            {!user && (
              <Button
                className="bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
                onClick={() => navigate(`/signin?redirect=${encodeURIComponent(`/challenge/${id}`)}`)}
              >
                {t('common.actions.signIn', 'Sign In')}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/challenges')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('common.challengeView.backToChallenges', 'Back to Challenges')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <Header />
        <div className="container mx-auto px-4 py-24 text-center max-w-lg">
          <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <Trophy className="h-8 w-8 text-slate-400" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{t('common.challengeView.challengeNotFound', 'Challenge not found')}</h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">{t('common.challengeView.challengeNotFoundDesc', "The challenge you're looking for doesn't exist or has been removed.")}</p>
          <Button 
            className="mt-8 bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
            onClick={() => navigate('/challenges')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('common.challengeView.backToChallenges', 'Back to Challenges')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Header />
      <div className="pt-16">
        <div
          className="min-h-screen pb-20"
        >
          {/* Challenge Header */}
          <div 
            className="w-full bg-cover bg-center h-48 sm:h-56 md:h-72 relative"
            style={{ 
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url(${challenge.image})` 
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="container mx-auto px-4 text-center text-white">
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 max-w-4xl mx-auto leading-tight">
                  {challenge.title}
                </h1>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                  {challenge.categories.map(category => (
                    <Badge key={category} className="bg-white/20 text-white hover:bg-white/30 text-xs sm:text-sm">
                      {category}
                    </Badge>
                  ))}
                </div>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-6 text-xs sm:text-sm">
                  <div className="flex items-center">
                    <Timer className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">{challenge.daysLeft === null ? t('common.challengeView.noDeadline', 'No deadline') : challenge.daysLeft > 0 ? `${challenge.daysLeft} ${t('common.challengeView.daysLeft', 'days left')}` : t('common.challengeView.challengeEnded', 'Challenge ended')}</span>
                    <span className="sm:hidden">{challenge.daysLeft === null ? t('common.challengeView.open', 'Open') : challenge.daysLeft > 0 ? `${challenge.daysLeft}${t('common.challengeView.daysLeftShort', 'd left')}` : t('common.challengeView.ended', 'Ended')}</span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">{challenge.participants} {t('common.challengeView.participants', 'participants')}</span>
                    <span className="sm:hidden">{challenge.participants}</span>
                  </div>
                  <div className="flex items-center">
                    <Trophy className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">
                      {challenge.total_prize > 0 
                        ? `${formatCurrency(challenge.total_prize, challenge.currency)} ${t('common.challengeView.inPrizes', 'in prizes')}` 
                        : (challenge.prize || t('common.marketing.noPrize', 'No prize'))}
                    </span>
                    <span className="sm:hidden">
                      {challenge.total_prize > 0 
                        ? formatCurrency(challenge.total_prize, challenge.currency) 
                        : (challenge.prize || t('common.marketing.noPrize', 'No prize'))}
                    </span>
                  </div>
                  {challenge.deadline && isValid(new Date(challenge.deadline)) && (
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">{t('common.challengeView.deadline', 'Deadline')}: {format(new Date(challenge.deadline), 'MMM d, yyyy')}</span>
                      <span className="sm:hidden">{format(new Date(challenge.deadline), 'MMM d')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              className="top-4 left-4 text-white hover:bg-white/20 z-10 pointer-events-auto"
              onClick={() => navigate('/challenges')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('common.challengeView.backToChallenges', 'Back to Challenges')}
            </Button>
          </div>
          
          {/* Winners Announcement Banner */}
          {challenge.scoresReleased && challenge.awards && (
            <div className="container mx-auto px-4 mt-6">
              <div className="bg-gradient-to-r from-amber-50 via-amber-100 to-orange-50 dark:from-amber-900/30 dark:via-amber-800/30 dark:to-orange-900/30 rounded-xl p-4 sm:p-6 border border-amber-200 dark:border-amber-800/40 shadow-lg">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-amber-500 rounded-full">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('common.challengeView.winnersAnnounced', 'Winners Announced!')}</h3>
                      <p className="text-sm text-amber-800 dark:text-amber-300">{t('common.challengeView.resultsAvailable', 'Results are now available for this challenge')}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setActiveTab('winners')}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-medium"
                  >
                    <Trophy className="h-4 w-4 mr-2" />
                    {t('common.challengeView.viewWinners', 'View Winners')}
                  </Button>
                </div>
                
                {/* Quick Winners Preview */}
                <div className="mt-4 pt-4 border-t border-amber-200 dark:border-amber-800/40 flex flex-wrap gap-3">
                  {challenge.awards.first && (
                    <div
                      className={`flex items-center gap-2 px-3 py-2 bg-white/60 dark:bg-slate-800/60 rounded-lg ${challenge.awards.first.projectId ? 'cursor-pointer hover:bg-white/80 dark:hover:bg-slate-700/60 transition-colors' : ''}`}
                      onClick={() => challenge.awards.first.projectId && navigate(`/p/${challenge.awards.first.projectId}`)}
                    >
                      <span className="w-6 h-6 bg-amber-400 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{challenge.awards.first.projectTitle}</span>
                      {challenge.awards.first.projectId && <ArrowRight className="h-3 w-3 text-amber-600 dark:text-amber-400" />}
                    </div>
                  )}
                  {challenge.awards.second && (
                    <div
                      className={`flex items-center gap-2 px-3 py-2 bg-white/60 dark:bg-slate-800/60 rounded-lg ${challenge.awards.second.projectId ? 'cursor-pointer hover:bg-white/80 dark:hover:bg-slate-700/60 transition-colors' : ''}`}
                      onClick={() => challenge.awards.second.projectId && navigate(`/p/${challenge.awards.second.projectId}`)}
                    >
                      <span className="w-6 h-6 bg-slate-400 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{challenge.awards.second.projectTitle}</span>
                      {challenge.awards.second.projectId && <ArrowRight className="h-3 w-3 text-slate-500 dark:text-slate-400" />}
                    </div>
                  )}
                  {challenge.awards.third && (
                    <div
                      className={`flex items-center gap-2 px-3 py-2 bg-white/60 dark:bg-slate-800/60 rounded-lg ${challenge.awards.third.projectId ? 'cursor-pointer hover:bg-white/80 dark:hover:bg-slate-700/60 transition-colors' : ''}`}
                      onClick={() => challenge.awards.third.projectId && navigate(`/p/${challenge.awards.third.projectId}`)}
                    >
                      <span className="w-6 h-6 bg-orange-400 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{challenge.awards.third.projectTitle}</span>
                      {challenge.awards.third.projectId && <ArrowRight className="h-3 w-3 text-orange-500 dark:text-orange-400" />}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Main Content */}
          <div className="container mx-auto px-4 mt-10">
            <div className="bg-white dark:bg-slate-900 rounded-t-xl border border-slate-200 dark:border-slate-800 shadow-lg">
              {/* Organizer and Action Row */}
              <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-slate-700 gap-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex-shrink-0 mr-3 sm:mr-4 overflow-hidden">
                    {challenge.organizerLogo ? (
                      <img 
                        src={challenge.organizerLogo} 
                        alt={challenge.organizer}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm sm:text-base">
                        {challenge.organizer.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.organizedBy', 'Organized by')}</p>
                    <h2 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">{challenge.organizer}</h2>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-1.5 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex-1 sm:flex-none"
                    onClick={() => {
                      const url = `${window.location.origin}/challenge/${id}`;
                      copyToClipboard(url);
                      toast.success(t('common.challengeView.linkCopied', 'Challenge link copied to clipboard!'));
                    }}
                  >
                    <Share2 className="h-4 w-4" />
                    {t('common.challengeView.share', 'Share')}
                  </Button>
                  {alreadyJoined ? (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="gap-1.5 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex-1 sm:flex-none cursor-default"
                      disabled
                    >
                      <Star className="h-4 w-4" />
                      {t('common.challengeView.joined', 'Joined')}
                    </Button>
                  ) : (!user || user.userType === 'participant') && challenge.status !== 'completed' && challenge.status !== 'archived' && (challenge.daysLeft === null || challenge.daysLeft > 0) ? (
                    <>
                      <Button 
                        size="sm" 
                        className="gap-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-slate-100 dark:text-slate-900 flex-1 sm:flex-none"
                        onClick={() => {handleAddChallenge(challenge.id)}}
                        disabled={isJoining}
                      >
                        {isJoining ? (
                          <>
                            <span className="h-4 w-4 border-2 border-slate-100 dark:border-slate-900 border-t-transparent rounded-full animate-spin mr-1"></span>
                            {t('common.challengeView.joining', 'Joining...')}
                          </>
                        ) : (
                          <>
                            <span className="hidden sm:inline">{t('common.challengeView.joinChallenge', 'Join Challenge')}</span>
                            <span className="sm:hidden">{t('common.challengeView.join', 'Join')}</span>
                          </>
                        )}
                      </Button>
                      {user && userTeams.length > 0 && challenge.allowTeams && (
                        <Button 
                          onClick={() => setShowTeamJoinModal(true)}
                          disabled={isJoining}
                          variant="outline"
                          size="sm"
                          className="gap-1.5 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex-1 sm:flex-none"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span className="hidden sm:inline">{t('common.challengeView.joinAsTeam', 'Join as Team')}</span>
                          <span className="sm:hidden">{t('common.challengeView.team', 'Team')}</span>
                        </Button>
                      )}
                    </>
                  ) : null}
                </div>
              </div>
              
              {/* Tabs Navigation */}
              <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
                  <TabsList className="h-12 sm:h-14 justify-start bg-transparent border-b-0 p-0 gap-2 sm:gap-6 min-w-max">
                    <TabsTrigger 
                      value="overview"
                      className="h-12 sm:h-14 px-2 sm:px-0 data-[state=active]:border-b-2 data-[state=active]:border-slate-900 dark:data-[state=active]:border-slate-100 rounded-none data-[state=active]:shadow-none text-slate-500 dark:text-slate-400 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white text-xs sm:text-sm whitespace-nowrap"
                    >
                      {t('common.challengeView.overview', 'Overview')}
                    </TabsTrigger>
                    <TabsTrigger 
                      value="details"
                      className="h-12 sm:h-14 px-2 sm:px-0 data-[state=active]:border-b-2 data-[state=active]:border-slate-900 dark:data-[state=active]:border-slate-100 rounded-none data-[state=active]:shadow-none text-slate-500 dark:text-slate-400 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white text-xs sm:text-sm whitespace-nowrap"
                    >
                      <span className="hidden sm:inline">{t('common.challengeView.detailsCriteria', 'Details & Criteria')}</span>
                      <span className="sm:hidden">{t('common.challengeView.details', 'Details')}</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="timeline"
                      className="h-12 sm:h-14 px-2 sm:px-0 data-[state=active]:border-b-2 data-[state=active]:border-slate-900 dark:data-[state=active]:border-slate-100 rounded-none data-[state=active]:shadow-none text-slate-500 dark:text-slate-400 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white text-xs sm:text-sm whitespace-nowrap"
                    >
                      {t('common.challengeView.timeline', 'Timeline')}
                    </TabsTrigger>
                    <TabsTrigger 
                      value="prizes"
                      className="h-12 sm:h-14 px-2 sm:px-0 data-[state=active]:border-b-2 data-[state=active]:border-slate-900 dark:data-[state=active]:border-slate-100 rounded-none data-[state=active]:shadow-none text-slate-500 dark:text-slate-400 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white text-xs sm:text-sm whitespace-nowrap"
                    >
                      {t('common.challengeView.prizes', 'Prizes')}
                    </TabsTrigger>
                    <TabsTrigger 
                      value="resources"
                      className="h-12 sm:h-14 px-2 sm:px-0 data-[state=active]:border-b-2 data-[state=active]:border-slate-900 dark:data-[state=active]:border-slate-100 rounded-none data-[state=active]:shadow-none text-slate-500 dark:text-slate-400 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white text-xs sm:text-sm whitespace-nowrap"
                    >
                      {t('common.challengeView.resources', 'Resources')}
                    </TabsTrigger>
                    {challenge.scoresReleased && (
                      <TabsTrigger 
                        value="winners"
                        className="h-12 sm:h-14 px-2 sm:px-0 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 dark:data-[state=active]:border-amber-400 rounded-none data-[state=active]:shadow-none text-amber-600 dark:text-amber-400 data-[state=active]:text-amber-700 dark:data-[state=active]:text-amber-300 text-xs sm:text-sm whitespace-nowrap font-medium"
                      >
                        <Trophy className="h-3.5 w-3.5 mr-1 inline" />
                        {t('common.challengeView.winners', 'Winners')}
                      </TabsTrigger>
                    )}
                  </TabsList>
                </div>
                
                {/* Tab Contents */}
                <TabsContent value="overview" className="p-4 sm:p-6 pt-6 sm:pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      <div>
                        <h3 className="text-xl font-semibold mb-4 text-slate-900 dark:text-white">{t('common.challengeView.challengeOverview', 'Challenge Overview')}</h3>
                        <div className="prose max-w-none">
                          {challenge.description.split('\n').map((paragraph, i) => (
                            <p key={i} className="mb-4 text-slate-700 dark:text-slate-300">{paragraph}</p>
                          ))}
                        </div>
                      </div>
                      
                      {challenge.skills.length > 0 && (
                        <div>
                          <h3 className="text-xl font-semibold mb-4 text-slate-900 dark:text-white">{t('common.challengeView.skillsNeeded', 'Skills Needed')}</h3>
                          <div className="flex flex-wrap gap-2">
                            {challenge.skills.map(skill => (
                              <Badge key={skill} variant="outline" className="px-3 py-1 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                                <Tag className="w-3.5 h-3.5 mr-1.5" />
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-6">
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                        <h4 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">{t('common.challengeView.challengeDetails', 'Challenge Details')}</h4>
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.submissionDeadline', 'Submission Deadline')}</p>
                            <p className="font-medium flex items-center text-slate-900 dark:text-white">
                              <CalendarDays className="w-4 h-4 mr-2 text-slate-600 dark:text-slate-400" />
                              {challenge.deadline && isValid(new Date(challenge.deadline))
                                ? format(new Date(challenge.deadline), 'MMMM d, yyyy') 
                                : t('common.challengeView.notSpecified', 'Not specified')}
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.prize', 'Prize')}</p>
                            <p className="font-medium flex items-center text-slate-900 dark:text-white">
                              <Trophy className="w-4 h-4 mr-2 text-slate-600 dark:text-slate-400" />
                              {challenge.total_prize > 0 
                                ? formatCurrency(challenge.total_prize, challenge.currency) 
                                : (challenge.prize || t('common.marketing.noPrize', 'No prize'))}
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.participation', 'Participation')}</p>
                            <p className="font-medium flex items-center text-slate-900 dark:text-white">
                              <Users className="w-4 h-4 mr-2 text-slate-600 dark:text-slate-400" />
                              {challenge.allowTeams 
                                ? `${t('common.challengeView.teamsAllowed', 'Teams of up to')} ${challenge.maxTeamSize} ${t('common.challengeView.allowed', 'allowed')}` 
                                : t('common.challengeView.individualOnly', 'Individual participation only')}
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.status', 'Status')}</p>
                            <p className="font-medium flex items-center text-slate-900 dark:text-white">
                              <Clock className="w-4 h-4 mr-2 text-slate-600 dark:text-slate-400" />
                              {challenge.daysLeft === null
                                ? t('common.challengeView.noDeadline', 'No deadline')
                                : challenge.daysLeft > 0 
                                  ? `${challenge.daysLeft} ${t('common.challengeView.daysRemaining', 'days remaining')}` 
                                  : t('common.challengeView.challengeEnded', 'Challenge ended')}
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.categories', 'Categories')}</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {challenge.categories.map(category => (
                                <span key={category} className="px-2 py-1 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium">
                                  {category}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="details" className="p-4 sm:p-6 pt-6 sm:pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      {challenge.requirements && (
                        <div>
                          <h3 className="text-xl font-semibold mb-4">{t('common.challengeView.requirements', 'Requirements')}</h3>
                          <div className="prose max-w-none">
                            {challenge.requirements.split('\n').map((paragraph, i) => (
                              <p key={i} className="mb-4">{paragraph}</p>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {challenge.evaluationCriteria && (
                        <div>
                          <h3 className="text-xl font-semibold mb-4">{t('common.challengeView.evaluationCriteria', 'Evaluation Criteria')}</h3>
                          <div className="prose max-w-none">
                            {challenge.evaluationCriteria.split('\n').map((paragraph, i) => (
                              <p key={i} className="mb-4">{paragraph}</p>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {challenge.judges && challenge.judges.length > 0 && (
                        <div>
                          <h3 className="text-xl font-semibold mb-4">{t('common.challengeView.judges', 'Judges')}</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {challenge.judges.map((judge, index) => (
                              <div key={index} className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg border border-border">
                                <Avatar className="h-10 w-10">
                                  <AvatarFallback className="bg-accent/10 text-accent">{judge.name ? judge.name.charAt(0) : '?'}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <h4 className="font-medium text-foreground">{judge.name || t('common.challengeView.unknownJudge', 'Unknown Judge')}</h4>
                                  <p className="text-sm text-muted-foreground">{judge.title || ''}</p>
                                  {judge.organization && (
                                    <p className="text-xs text-muted-foreground mt-1">{judge.organization}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      {challenge.termsAndConditions && (
                        <div className="bg-muted/20 rounded-lg p-6 border border-border">
                          <h4 className="text-lg font-semibold mb-4 text-foreground">{t('common.challengeView.termsConditions', 'Terms & Conditions')}</h4>
                          <div className="text-sm text-muted-foreground prose max-w-none">
                            <p>{challenge.termsAndConditions}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="timeline" className="p-4 sm:p-6 pt-6 sm:pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2">
                      <h3 className="text-xl font-semibold mb-6">{t('common.challengeView.timeline', 'Challenge Timeline')}</h3>
                      
                      {challenge.timeline && challenge.timeline.length > 0 ? (
                        <div className="relative">
                          {/* Timeline connector line */}
                          <div className="absolute h-full w-px bg-gray-200 left-4"></div>
                          
                          {/* Timeline items */}
                          <div className="space-y-6">
                            {/* Start date */}
                            <div className="relative pl-12">
                              <div className="absolute left-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                <Calendar className="h-4 w-4 text-white" />
                              </div>
                              <h4 className="font-medium">{t('common.challengeView.challengeLaunch', 'Challenge Launch')}</h4>
                              <p className="text-sm text-gray-500">
                                {challenge.createdAt && isValid(challenge.createdAt)
                                  ? format(challenge.createdAt, 'MMMM d, yyyy')
                                  : t('common.challengeView.dateNotAvailable', 'Date not available')}
                              </p>
                            </div>

                            {/* Timeline phases */}
                            {challenge.timeline.map((phase, index) => (
                              <div key={index} className="relative pl-12">
                                <div className="absolute left-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                  <BarChart2 className="h-4 w-4 text-gray-600" />
                                </div>
                                <h4 className="font-medium">{phase.phase}</h4>
                                {phase.startDate && phase.endDate ? (
                                  <p className="text-sm text-gray-500">
                                    {isValid(new Date(phase.startDate)) && isValid(new Date(phase.endDate)) 
                                      ? `${format(new Date(phase.startDate), 'MMM d')} - ${format(new Date(phase.endDate), 'MMM d, yyyy')}`
                                      : t('common.challengeView.dateRangeNotAvailable', 'Date range not available')}
                                  </p>
                                ) : null}
                              </div>
                            ))}
                            
                            {/* End date */}
                            <div className="relative pl-12">
                              <div className="absolute left-0 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                <Trophy className="h-4 w-4 text-white" />
                              </div>
                              <h4 className="font-medium">{t('common.challengeView.winnersAnnouncedLabel', 'Winners Announced')}</h4>
                              {challenge.timeline.length > 0 && 
                               challenge.timeline[challenge.timeline.length - 1].endDate && 
                               isValid(new Date(challenge.timeline[challenge.timeline.length - 1].endDate)) ? (
                                <p className="text-sm text-gray-500">
                                  After {format(new Date(challenge.timeline[challenge.timeline.length - 1].endDate), 'MMMM d, yyyy')}
                                </p>
                              ) : (
                                <p className="text-sm text-gray-500">{t('common.challengeView.dateTbd', 'Date to be determined')}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-gray-500">{t('common.challengeView.noTimeline', 'No detailed timeline provided for this challenge.')}</div>
                      )}
                    </div>
                    
                    <div className="bg-muted/20 rounded-lg p-6 border border-border">
                      <h4 className="text-lg font-semibold mb-4 text-foreground">{t('common.challengeView.importantDates', 'Important Dates')}</h4>
                      <div className="space-y-4">                        
                        <div>
                          <p className="text-sm text-muted-foreground">{t('common.challengeView.submissionDeadline', 'Submission Deadline')}</p>
                          <p className="font-medium text-foreground">
                            {challenge.deadline && isValid(new Date(challenge.deadline))
                              ? format(new Date(challenge.deadline), 'MMMM d, yyyy') 
                              : t('common.challengeView.notSpecified', 'Not specified')}
                          </p>
                        </div>
                        
                        {challenge.timeline && challenge.timeline.map((phase, index) => (
                          <div key={index}>
                            <p className="text-sm text-muted-foreground">{phase.phase}</p>
                            {phase.startDate && phase.endDate && 
                             isValid(new Date(phase.startDate)) && isValid(new Date(phase.endDate)) ? (
                              <p className="font-medium text-foreground">
                                {format(new Date(phase.startDate), 'MMM d')} - {format(new Date(phase.endDate), 'MMM d, yyyy')}
                              </p>
                            ) : (
                              <p className="font-medium text-foreground">{t('common.challengeView.dateTbdShort', 'Date TBD')}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="prizes" className="p-4 sm:p-6 pt-6 sm:pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2">
                      <h3 className="text-xl font-semibold mb-6">{t('common.challengeView.prizes', 'Prizes')}</h3>
                      
                      {/* Visual Prize Distribution (only tiers with a configured amount) */}
                      {(challenge.prizeDistribution?.first > 0 || challenge.prizeDistribution?.second > 0 || challenge.prizeDistribution?.third > 0) && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                        {/* 1st Place */}
                        {challenge.prizeDistribution?.first > 0 && (
                        <div className="bg-gradient-to-b from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 p-6 rounded-lg border border-amber-200 dark:border-amber-800/30 text-center">
                          <div className="mx-auto w-16 h-16 bg-amber-400 dark:bg-amber-600 rounded-full flex items-center justify-center mb-4">
                            <Trophy className="h-8 w-8 text-white" />
                          </div>
                          <h4 className="font-bold text-lg mb-1 text-foreground">{t('common.challengeView.firstPlace', '1st Place')}</h4>
                          <p className="text-amber-800 dark:text-amber-300 font-bold text-xl">
                            {formatCurrency(challenge.prizeDistribution.first, challenge.currency)}
                          </p>
                        </div>
                        )}
                        
                        {/* 2nd Place */}
                        {challenge.prizeDistribution?.second > 0 && (
                        <div className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-700/50 p-6 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
                          <div className="mx-auto w-16 h-16 bg-gray-400 dark:bg-gray-500 rounded-full flex items-center justify-center mb-4">
                            <Award className="h-8 w-8 text-white" />
                          </div>
                          <h4 className="font-bold text-lg mb-1 text-foreground">{t('common.challengeView.secondPlace', '2nd Place')}</h4>
                          <p className="text-gray-800 dark:text-gray-200 font-bold text-xl">
                            {formatCurrency(challenge.prizeDistribution.second, challenge.currency)}
                          </p>
                        </div>
                        )}
                        
                        {/* 3rd Place */}
                        {challenge.prizeDistribution?.third > 0 && (
                        <div className="bg-gradient-to-b from-amber-50/70 to-amber-100/70 dark:from-amber-900/10 dark:to-amber-800/10 p-6 rounded-lg border border-amber-200/70 dark:border-amber-800/20 text-center">
                          <div className="mx-auto w-16 h-16 bg-amber-700 dark:bg-amber-500 rounded-full flex items-center justify-center mb-4">
                            <Award className="h-8 w-8 text-white" />
                          </div>
                          <h4 className="font-bold text-lg mb-1 text-foreground">{t('common.challengeView.thirdPlace', '3rd Place')}</h4>
                          <p className="text-amber-800 dark:text-amber-300 font-bold text-xl">
                            {formatCurrency(challenge.prizeDistribution.third, challenge.currency)}
                          </p>
                        </div>
                        )}
                      </div>
                      )}

                      {/* Additional Prizes */}
                      {challenge.prizeDistribution?.additional && challenge.prizeDistribution.additional.length > 0 && (
                        <div className="mt-8 mb-8">
                          <h4 className="text-lg font-semibold mb-4">{t('common.challengeView.specialPrizes', 'Special Prizes')}</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {challenge.prizeDistribution.additional.map((prize, index) => (
                              <div key={index} className="flex justify-between items-center bg-card shadow-sm border border-border p-4 rounded-lg">
                                <div className="flex items-center">
                                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent mr-3">
                                    <Award className="h-5 w-5" />
                                  </div>
                                  <span className="font-medium text-foreground">{prize.name || t('common.challengeView.specialPrize', 'Special Prize')}</span>
                                </div>
                                <span className="text-accent font-bold text-lg">{formatCurrency(Number(prize.amount || 0), challenge.currency)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Non-monetary benefits */}
                      {challenge.prize && (
                        <div className="mt-8 bg-accent/5 p-6 rounded-lg border border-accent/20">
                          <h4 className="text-lg font-semibold mb-3 flex items-center text-foreground">
                            <BriefcaseBusiness className="h-5 w-5 mr-2 text-accent" />
                            {t('common.challengeView.additionalOpportunities', 'Additional Opportunities')}
                          </h4>
                        <div className="flex items-center">
                            <svg className="h-4 w-4 text-accent mr-2" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <p className="text-muted-foreground">{challenge.prize}</p>
                        </div>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <div className="bg-muted/20 rounded-lg p-6 border border-border">
                        <h4 className="text-lg font-semibold mb-4 text-foreground">{t('common.challengeView.totalPrizePool', 'Total Prize Pool')}</h4>
                        <p className="text-3xl font-bold text-accent">
                          {formatCurrency(challenge.total_prize, challenge.currency)}
                        </p>
                        
                        <div className="mt-6 pt-6 border-t border-border">
                          <h4 className="font-medium mb-3 text-foreground">{t('common.challengeView.howPrizesAwarded', 'How prizes are awarded')}</h4>
                          <p className="text-sm text-muted-foreground mb-4">
                            {t('common.challengeView.prizesDistributed', 'Winners will be selected based on the evaluation criteria. Prizes will be distributed within 30 days of the winners announcement.')}
                          </p>
                        </div>
                      </div>
                      
                      {challenge.deadline && isValid(new Date(challenge.deadline)) && (
                        <div className="mt-6 bg-muted/20 rounded-lg p-6 border border-border">
                          <h4 className="text-lg font-semibold mb-3 text-foreground">{t('common.challengeView.submissionDeadline', 'Submission Deadline')}</h4>
                          <div className="flex items-center text-foreground">
                            <CalendarDays className="h-5 w-5 mr-2 text-accent" />
                            <p className="font-medium">
                              {format(new Date(challenge.deadline), 'MMMM d, yyyy')}
                            </p>
                          </div>
                          {challenge.daysLeft === null ? null : challenge.daysLeft > 0 ? (
                            <div className="mt-2 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 text-sm font-medium px-3 py-1 rounded-full inline-flex items-center">
                              <Clock className="h-3.5 w-3.5 mr-1" />
                              {challenge.daysLeft} {t('common.challengeView.daysLeftToSubmit', 'days left to submit')}
                            </div>
                          ) : (
                            <div className="mt-2 bg-muted text-muted-foreground text-sm font-medium px-3 py-1 rounded-full inline-flex items-center">
                              <Clock className="h-3.5 w-3.5 mr-1" />
                              {t('common.challengeView.submissionEnded', 'Submission period ended')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="resources" className="p-4 sm:p-6 pt-6 sm:pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2">
                      <h3 className="text-xl font-semibold mb-6">{t('common.challengeView.resources', 'Resources')}</h3>
                      
                      {challenge.resources && challenge.resources.length > 0 ? (
                        <div className="space-y-4">
                          {challenge.resources.map((resource, index) => (
                            <div key={index} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
                              <div className="flex items-center">
                                {resource.type === 'link' ? (
                                  <Link2 className="h-5 w-5 mr-3 text-accent" />
                                ) : resource.type === 'api' ? (
                                  <Copy className="h-5 w-5 mr-3 text-accent" />
                                ) : (
                                    <Download className="h-5 w-5 mr-3 text-accent" />
                                )}
                                <div>
                                  <h4 className="font-medium text-foreground">{resource.title}</h4>
                                  <p className="text-sm text-muted-foreground">{resource.type === 'link' ? t('common.challengeView.externalLink', 'External link') : t('common.challengeView.apiKey', 'API key')}</p>
                                </div>
                              </div>
                              {resource.type === 'link' && (<Button variant="outline" size="sm" onClick={() => window.open(resource.link, '_blank')}>
                                {t('common.challengeView.visit', 'Visit')}
                              </Button>)}
                                {resource.type === 'api' && (<Button variant="outline" size="sm" onClick={() => {
                                    copyToClipboard(resource.link)
                                    toast.success(t('common.challengeView.apiKeyCopied', 'API Key copied to clipboard'))
                                    }}>
                                    {t('common.challengeView.copyApiKey', 'Copy API Key')}
                                    </Button>)}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-gray-500">{t('common.challengeView.noResources', 'No resources have been provided for this challenge.')}</div>
                      )}
                      
                      {challenge.faq && challenge.faq.length > 0 && (
                        <div className="mt-10">
                          <h3 className="text-xl font-semibold mb-6">{t('common.challengeView.frequentlyAskedQuestions', 'Frequently Asked Questions')}</h3>
                          <div className="space-y-6">
                            {challenge.faq.map((item, index) => (
                              <div key={index} className="bg-card border border-border rounded-lg p-5">
                                <h4 className="font-semibold text-lg mb-2 text-foreground">{item.question}</h4>
                                <p className="text-muted-foreground">{item.answer}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <div className="bg-muted/20 rounded-lg p-6 border border-border">
                        <h4 className="text-lg font-semibold mb-4 text-foreground">{t('common.challengeView.needHelp', 'Need Help?')}</h4>
                        <p className="text-muted-foreground mb-6">
                          {t('common.challengeView.needHelpDesc', 'Have questions about this challenge or need technical assistance? Get in touch with the challenge organizers.')}
                        </p>
                        <Button variant="outline" className="w-full mb-3 border-border hover:bg-accent/5 text-foreground hover:text-accent"
                          onClick={() => challenge.organizerWebsite && window.open(challenge.organizerWebsite, '_blank')}
                          disabled={!challenge.organizerWebsite}
                        >
                          <Globe className="h-4 w-4 mr-2" />
                          {t('common.challengeView.visitOrganizerWebsite', 'Visit Organizer Website')}
                        </Button>
                        <Button variant="outline" className="w-full border-border hover:bg-accent/5 text-foreground hover:text-accent"
                          onClick={() => navigate('/help')}
                        >
                          {t('common.challengeView.contactSupport', 'Contact Support')}
                        </Button>
                      </div>
                      
                      {relatedChallenges.length > 0 && (
                        <div className="mt-6 bg-muted/20 rounded-lg p-6 border border-border">
                          <h4 className="text-lg font-semibold mb-4 text-foreground">{t('common.challengeView.similarChallenges', 'Similar Challenges')}</h4>
                          <div className="space-y-4">
                            {relatedChallenges.map(related => (
                              <div 
                                key={related.id} 
                                className="flex items-start space-x-3 cursor-pointer hover:bg-accent/5 p-2 rounded-lg transition-colors"
                                onClick={() => navigate(`/challenge/${related.id}`)}
                              >
                                <img 
                                  src={related.image} 
                                  alt={related.title}
                                  className="w-14 h-14 rounded-md object-cover"
                                />
                                <div>
                                  <h5 className="font-medium text-sm hover:text-accent transition-colors text-foreground">
                                    {related.title}
                                  </h5>
                                  <p className="text-xs text-muted-foreground">{related.organizer}</p>
                                  <p className="text-xs font-medium text-accent">{related.prize}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
                
                {/* Winners Tab Content - Only shown when scores are released */}
                {challenge.scoresReleased && challenge.awards && (
                  <TabsContent value="winners" className="p-4 sm:p-6 pt-6 sm:pt-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                      <div className="lg:col-span-2">
                        <div className="flex items-center gap-2 mb-6">
                          <Trophy className="h-6 w-6 text-amber-500" />
                          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{t('common.challengeView.challengeWinners', 'Challenge Winners')}</h3>
                        </div>
                        
                        {/* Top 3 Winners */}
                        <div className="space-y-4 mb-8">
                          {/* 1st Place */}
                          {challenge.awards.first && (
                            <div
                              className={`flex items-center justify-between p-5 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl border border-amber-200 dark:border-amber-800/30 ${challenge.awards.first.projectId ? 'cursor-pointer hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition-all' : ''}`}
                              onClick={() => challenge.awards.first.projectId && navigate(`/p/${challenge.awards.first.projectId}`)}
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-amber-400 dark:bg-amber-500 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                                  1st
                                </div>
                                <div>
                                  <p className="font-semibold text-lg text-slate-900 dark:text-white">{challenge.awards.first.projectTitle}</p>
                                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                    {challenge.awards.first.participantType === 'team' ? (
                                      <Users className="h-4 w-4" />
                                    ) : (
                                      <User className="h-4 w-4" />
                                    )}
                                    <span>{challenge.awards.first.participantName || 'Anonymous'}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  {challenge.awards.first.score != null && (
                                    <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-0 mb-1">
                                      <Star className="h-3 w-3 mr-1 fill-current" />
                                      {challenge.awards.first.score}/100
                                    </Badge>
                                  )}
                                  <p className="font-bold text-xl text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(challenge.awards.first.prize || 0, challenge.currency)}
                                  </p>
                                </div>
                                {challenge.awards.first.projectId && <ArrowRight className="h-5 w-5 text-amber-500" />}
                              </div>
                            </div>
                          )}
                          
                          {/* 2nd Place */}
                          {challenge.awards.second && (
                            <div
                              className={`flex items-center justify-between p-5 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 ${challenge.awards.second.projectId ? 'cursor-pointer hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600 transition-all' : ''}`}
                              onClick={() => challenge.awards.second.projectId && navigate(`/p/${challenge.awards.second.projectId}`)}
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-400 dark:bg-slate-500 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                                  2nd
                                </div>
                                <div>
                                  <p className="font-semibold text-lg text-slate-900 dark:text-white">{challenge.awards.second.projectTitle}</p>
                                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                    {challenge.awards.second.participantType === 'team' ? (
                                      <Users className="h-4 w-4" />
                                    ) : (
                                      <User className="h-4 w-4" />
                                    )}
                                    <span>{challenge.awards.second.participantName || 'Anonymous'}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  {challenge.awards.second.score != null && (
                                    <Badge className="bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300 border-0 mb-1">
                                      <Star className="h-3 w-3 mr-1 fill-current" />
                                      {challenge.awards.second.score}/100
                                    </Badge>
                                  )}
                                  <p className="font-bold text-xl text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(challenge.awards.second.prize || 0, challenge.currency)}
                                  </p>
                                </div>
                                {challenge.awards.second.projectId && <ArrowRight className="h-5 w-5 text-slate-400" />}
                              </div>
                            </div>
                          )}
                          
                          {/* 3rd Place */}
                          {challenge.awards.third && (
                            <div
                              className={`flex items-center justify-between p-5 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/10 dark:to-orange-800/10 rounded-xl border border-orange-200 dark:border-orange-800/30 ${challenge.awards.third.projectId ? 'cursor-pointer hover:shadow-md hover:border-orange-300 dark:hover:border-orange-700 transition-all' : ''}`}
                              onClick={() => challenge.awards.third.projectId && navigate(`/p/${challenge.awards.third.projectId}`)}
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-orange-400 dark:bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                                  3rd
                                </div>
                                <div>
                                  <p className="font-semibold text-lg text-slate-900 dark:text-white">{challenge.awards.third.projectTitle}</p>
                                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                    {challenge.awards.third.participantType === 'team' ? (
                                      <Users className="h-4 w-4" />
                                    ) : (
                                      <User className="h-4 w-4" />
                                    )}
                                    <span>{challenge.awards.third.participantName || 'Anonymous'}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  {challenge.awards.third.score != null && (
                                    <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-0 mb-1">
                                      <Star className="h-3 w-3 mr-1 fill-current" />
                                      {challenge.awards.third.score}/100
                                    </Badge>
                                  )}
                                  <p className="font-bold text-xl text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(challenge.awards.third.prize || 0, challenge.currency)}
                                  </p>
                                </div>
                                {challenge.awards.third.projectId && <ArrowRight className="h-5 w-5 text-orange-400" />}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Special Awards */}
                        {challenge.awards.specialAwards && challenge.awards.specialAwards.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-4">
                              <Award className="h-5 w-5 text-purple-500" />
                              <h4 className="text-lg font-semibold text-slate-900 dark:text-white">{t('common.challengeView.specialAwards', 'Special Awards')}</h4>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {challenge.awards.specialAwards.map((award: any, index: number) => (
                                <div
                                  key={index}
                                  className={`p-4 bg-purple-50 dark:bg-purple-900/10 rounded-lg border border-purple-200 dark:border-purple-800/30 ${award.projectId ? 'cursor-pointer hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all' : ''}`}
                                  onClick={() => award.projectId && navigate(`/p/${award.projectId}`)}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Award className="h-4 w-4 text-purple-500" />
                                      <span className="font-semibold text-purple-700 dark:text-purple-300">{award.awardName}</span>
                                    </div>
                                    {award.projectId && <ArrowRight className="h-4 w-4 text-purple-400" />}
                                  </div>
                                  <p className="font-medium text-slate-900 dark:text-white">{award.projectTitle}</p>
                                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mt-1">
                                    {award.participantType === 'team' ? (
                                      <Users className="h-3 w-3" />
                                    ) : (
                                      <User className="h-3 w-3" />
                                    )}
                                    <span>{award.participantName || 'Anonymous'}</span>
                                  </div>
                                  <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                                    {formatCurrency(award.prize || 0, challenge.currency)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Sidebar */}
                      <div>
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                          <h4 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">{t('common.challengeView.resultsSummary', 'Results Summary')}</h4>
                          <div className="space-y-4">
                            {challenge.scoresReleasedAt && (
                            <div>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.resultsAnnounced', 'Results Announced')}</p>
                              <p className="font-medium text-slate-900 dark:text-white">
                                {format(challenge.scoresReleasedAt, 'MMMM d, yyyy')}
                              </p>
                            </div>
                            )}
                            <div>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.totalPrizePool', 'Total Prize Pool')}</p>
                              <p className="font-bold text-xl text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(challenge.total_prize || 0, challenge.currency)}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{t('common.challengeView.totalParticipants', 'Total Participants')}</p>
                              <p className="font-medium text-slate-900 dark:text-white">
                                {challenge.participants} {t('common.challengeView.participants', 'participants')}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-4 bg-amber-50 dark:bg-amber-900/10 rounded-lg p-4 border border-amber-200 dark:border-amber-800/30">
                          <p className="text-sm text-amber-800 dark:text-amber-300">
                            {t('common.challengeView.congratulations', 'Congratulations to all winners! Prize distribution will be completed within 30 days.')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                )}
              </Tabs>
            </div>
          </div>
        </div>
      </div>
      
      {/* Team Join Modal */}
      {showTeamJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              {t('common.challengeView.joinAsTeamTitle', 'Join Challenge as Team')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              {t('common.challengeView.joinAsTeamDesc', 'Select a team to join this challenge together.')}
            </p>
            
            <div className="space-y-3 mb-6">
              {userTeams.map(team => (
                <div 
                  key={team.id}
                  className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                  onClick={() => handleJoinAsTeam(team.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-slate-900 dark:text-white">{team.name}</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {team.currentMembers}/{team.maxMembers} {t('common.challengeView.members', 'members')}
                      </p>
                    </div>
                    <Button size="sm" disabled={isJoining}>
                      {isJoining ? t('common.challengeView.joining', 'Joining...') : t('common.challengeView.join', 'Join')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => setShowTeamJoinModal(false)}
                className="flex-1"
              >
                {t('common.challengeView.cancel', 'Cancel')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Skeleton loader for the challenge view
const ChallengeSkeleton = () => (
  <div className="pt-16"> {/* Add padding top to account for the fixed header */}
    {/* Header skeleton */}
    <div className="w-full h-48 sm:h-56 md:h-72 bg-slate-200 dark:bg-slate-800 animate-pulse relative mb-10">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="container mx-auto px-4 text-center">
          <Skeleton className="h-8 sm:h-10 md:h-12 w-3/4 max-w-2xl mx-auto mb-4 bg-slate-300 dark:bg-slate-700" />
          <div className="flex justify-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <Skeleton className="h-5 sm:h-6 w-16 sm:w-20 bg-slate-300 dark:bg-slate-700" />
            <Skeleton className="h-5 sm:h-6 w-20 sm:w-24 bg-slate-300 dark:bg-slate-700" />
            <Skeleton className="h-5 sm:h-6 w-12 sm:w-16 bg-slate-300 dark:bg-slate-700" />
          </div>
          <div className="flex justify-center gap-3 sm:gap-4">
            <Skeleton className="h-3 sm:h-4 w-24 sm:w-32 bg-slate-300 dark:bg-slate-700" />
            <Skeleton className="h-3 sm:h-4 w-20 sm:w-28 bg-slate-300 dark:bg-slate-700" />
            <Skeleton className="h-3 sm:h-4 w-32 sm:w-40 bg-slate-300 dark:bg-slate-700" />
          </div>
        </div>
      </div>
    </div>
    
    {/* Content skeleton */}
    <div className="container mx-auto px-4 mt-10">
      <div className="bg-card rounded-t-xl border border-border shadow-lg">
        <div className="p-4 sm:p-6 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center">
              <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-full mr-3 sm:mr-4" />
              <div>
                <Skeleton className="h-3 w-16 sm:w-20 mb-1" />
                <Skeleton className="h-4 sm:h-5 w-32 sm:w-40" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-2 w-full sm:w-auto">
              <Skeleton className="h-9 w-full sm:w-24" />
              <Skeleton className="h-9 w-full sm:w-24" />
              <Skeleton className="h-9 w-full sm:w-32" />
            </div>
          </div>
        </div>
        
        <div className="px-4 sm:px-6 border-b border-border">
          <div className="flex gap-2 sm:gap-6 py-3 sm:py-4 overflow-x-auto">
            <Skeleton className="h-6 sm:h-6 w-16 sm:w-20 flex-shrink-0" />
            <Skeleton className="h-6 sm:h-6 w-20 sm:w-32 flex-shrink-0" />
            <Skeleton className="h-6 sm:h-6 w-16 sm:w-24 flex-shrink-0" />
            <Skeleton className="h-6 sm:h-6 w-16 sm:w-20 flex-shrink-0" />
            <Skeleton className="h-6 sm:h-6 w-20 sm:w-28 flex-shrink-0" />
          </div>
        </div>
        
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-6 sm:h-8 w-32 sm:w-48 mb-4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              
              <div className="pt-4">
                <Skeleton className="h-6 sm:h-8 w-32 sm:w-48 mb-4" />
                <div className="flex flex-wrap gap-2">
                  <Skeleton className="h-6 sm:h-8 w-16 sm:w-20" />
                  <Skeleton className="h-6 sm:h-8 w-20 sm:w-24" />
                  <Skeleton className="h-6 sm:h-8 w-24 sm:w-28" />
                  <Skeleton className="h-6 sm:h-8 w-12 sm:w-16" />
                  <Skeleton className="h-6 sm:h-8 w-20 sm:w-24" />
                </div>
              </div>
            </div>
            
            <div>
              <Skeleton className="h-48 sm:h-64 w-full rounded-lg mb-6" />
              <Skeleton className="h-8 sm:h-10 w-full rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
    
    {/* Bottom Action Bar Skeleton */}
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 flex justify-center z-10">
      <div className="container flex justify-between items-center">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-36" />
      </div>
    </div>
  </div>
);