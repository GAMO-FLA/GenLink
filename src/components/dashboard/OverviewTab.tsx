import { ChevronRight, Star, Target, Trophy, Users, Clock, Mail } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import StatsCard from '@/components/dashboard/StatsCard';
import WelcomeSection from '@/components/dashboard/WelcomeSection';
import SearchAndFilter from '@/components/dashboard/challenges/SearchAndFilter';
import ChallengeCard from '@/components/dashboard/challenges/ChallengeCard';
import QuickLinks from '@/components/dashboard/QuickLinks';
import { Button } from '@/components/ui/button';
import { useState, useEffect, useMemo } from 'react';
import useChallenges from '@/components/dashboard/challenges/useChallenges';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/lib/currency';
import { ParticipantStats, calculateChange, formatStatNumber, formatStatPercentage } from '@/types/stats';

export default function OverviewTab({setActiveView, user}) {
    const { t } = useI18n();
    const [showAllChallenges, setShowAllChallenges] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [prevStats, setPrevStats] = useState<ParticipantStats>({});
    const [statsLoading, setStatsLoading] = useState(true);
    const [challengesLoading, setChallengesLoading] = useState(true);
    const [userChallenges, setUserChallenges] = useState<any[]>([]);
    const [recentChallenges, setRecentChallenges] = useState<any[]>([]);
    const [activeTeamsCount, setActiveTeamsCount] = useState(0);
    const [challengeInvitations, setChallengeInvitations] = useState<any[]>([]);

    const navigate = useNavigate();

    // Fetch prev values from stats doc (for change text) and active teams count
    useEffect(() => {
        const fetchStatsAndTeams = async () => {
            if (!user?.uid) return;
            setStatsLoading(true);
            try {
                const [statsSnap, teamsSnap] = await Promise.all([
                    getDoc(doc(db, 'stats', user.uid)),
                    getDocs(query(
                        collection(db, 'users', user.uid, 'teams'),
                        where('status', '==', 'active')
                    ))
                ]);

                if (statsSnap.exists()) {
                    setPrevStats(statsSnap.data() || {});
                }
                setActiveTeamsCount(teamsSnap.size);
            } catch (error) {
                console.error("Error fetching stats/teams:", error);
            } finally {
                setStatsLoading(false);
            }
        };

        fetchStatsAndTeams();
    }, [user?.uid]);

    // Fetch user's challenges
    useEffect(() => {
        const fetchUserChallenges = async () => {
            if (!user?.uid) return;
            setChallengesLoading(true);
            try {
                const userChallengesRef = collection(db, 'users', user.uid, 'challenges');
                const userChallengesSnap = await getDocs(userChallengesRef);
                
                const challengesData: any[] = [];
                const recentInProgressChallenges: any[] = [];
                
                for (const challengeDoc of userChallengesSnap.docs) {
                    const challengeId = challengeDoc.id;
                    const userChallengeData = challengeDoc.data();
                    
                    const challengeRef = doc(db, 'challenges', challengeId);
                    const challengeSnap = await getDoc(challengeRef);
                    
                    if (challengeSnap.exists()) {
                        const challengeData = challengeSnap.data();
                        
                        const submissionId = `${user.uid}_${challengeId}`;
                        const submissionRef = doc(db, 'submissions', submissionId);
                        const submissionSnap = await getDoc(submissionRef);
                        const submissionData = submissionSnap.exists() ? submissionSnap.data() : null;
                        
                        const deadlineDate = challengeData.deadline ? new Date(challengeData.deadline) : null;
                        const today = new Date();
                        const daysLeft = deadlineDate 
                            ? Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                            : 0;
                        
                        const formattedChallenge = {
                            id: challengeId,
                            title: challengeData.title || 'Unnamed Challenge',
                            description: challengeData.description || '',
                            organization: challengeData.companyInfo?.name || 'Unknown Organization',
                            participants: challengeData.participants || 0,
                            status: userChallengeData.status || 'in-progress',
                            submissions: 0,
                            progress: submissionData?.progress || 0,
                            daysLeft: daysLeft,
                            prize: challengeData.total_prize ? formatCurrency(challengeData.total_prize, challengeData.currency) : 'No prize',
                            deadline: challengeData.deadline || null,
                            joinedAt: userChallengeData.joinedAt ? new Date(userChallengeData.joinedAt) : new Date(),
                            image: challengeData.coverImageUrl || "/placeholder-challenge.jpg"
                        };
                        
                        challengesData.push(formattedChallenge);
                        
                        if (userChallengeData.status === 'in-progress') {
                            recentInProgressChallenges.push(formattedChallenge);
                        }
                    }
                }
                
                recentInProgressChallenges.sort((a, b) => b.joinedAt - a.joinedAt);
                
                setUserChallenges(challengesData);
                setRecentChallenges(recentInProgressChallenges.slice(0, 5));
                
            } catch (error) {
                console.error("Error fetching user challenges:", error);
            } finally {
                setChallengesLoading(false);
            }
        };
        
        fetchUserChallenges();
    }, [user?.uid]);

    // Fetch pending challenge invitations
    useEffect(() => {
        const fetchChallengeInvitations = async () => {
            if (!user?.uid) return;
            try {
                const invRef = collection(db, 'users', user.uid, 'invitations');
                const invQuery = query(invRef, where('type', '==', 'challenge'), where('status', '==', 'pending'));
                const invSnap = await getDocs(invQuery);
                const invitations = invSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                setChallengeInvitations(invitations);
            } catch (error) {
                console.error("Error fetching challenge invitations:", error);
            }
        };
        fetchChallengeInvitations();
    }, [user?.uid]);

    // Compute stats from source data, using prev from stats doc for change text
    const stats = useMemo(() => {
        const activeChallengesCount = userChallenges.filter(c => c.status === 'in-progress').length;
        const submittedCount = userChallenges.filter(c => c.status === 'submitted' || c.status === 'completed').length;
        const expiredCount = userChallenges.filter(c => c.status === 'expired').length;
        const completedCount = userChallenges.filter(c => c.status === 'completed').length;
        const finishedTotal = completedCount + expiredCount;
        const successRateValue = finishedTotal > 0 ? Math.round((completedCount / finishedTotal) * 100) : 0;

        const getPrev = (field: any): number => {
            if (!field) return 0;
            if (typeof field.prev === 'number') return field.prev;
            return 0;
        };

        const acChange = calculateChange(activeChallengesCount, getPrev(prevStats.activeChallenges));
        const teamsChange = calculateChange(activeTeamsCount, getPrev(prevStats.activeTeams));
        const subChange = calculateChange(submittedCount, getPrev(prevStats.totalSubmissions));
        const srChange = calculateChange(successRateValue, getPrev(prevStats.successRate));

        const changeText = (c: { change: number; isPositive: boolean }) =>
            `${c.isPositive ? '+' : ''}${c.change}% this month`;

        return [
            { 
                label: t('common.dashboard.activeChallenges', 'Active Challenges'), 
                value: formatStatNumber(activeChallengesCount), 
                change: changeText(acChange),
                isPositive: acChange.isPositive,
                icon: Trophy,
                color: 'text-purple-500',
                bg: 'bg-purple-500/10'
            },
            { 
                label: t('common.dashboard.activeTeams', 'Active Teams'), 
                value: formatStatNumber(activeTeamsCount), 
                change: changeText(teamsChange),
                isPositive: teamsChange.isPositive,
                icon: Users,
                color: 'text-blue-500',
                bg: 'bg-blue-500/10'
            },
            { 
                label: t('common.dashboard.totalSubmissions', 'Total Submissions'), 
                value: formatStatNumber(submittedCount), 
                change: changeText(subChange),
                isPositive: subChange.isPositive,
                icon: Target,
                color: 'text-green-500',
                bg: 'bg-green-500/10'
            },
            { 
                label: t('common.dashboard.successRate', 'Success Rate'), 
                value: formatStatPercentage(successRateValue), 
                change: changeText(srChange),
                isPositive: srChange.isPositive,
                icon: Star,
                color: 'text-yellow-500',
                bg: 'bg-yellow-500/10'
            }
        ];
    }, [userChallenges, activeTeamsCount, prevStats, t]);

    const filteredChallenges = useChallenges(userChallenges, searchQuery, selectedFilter);
    const displayedChallenges = showAllChallenges ? filteredChallenges : filteredChallenges.slice(0, 3);

    return (
        <div className="space-y-4 sm:space-y-6 lg:space-y-8">
            <WelcomeSection 
                title={`${t('common.dashboard.welcomeBack', 'Welcome back')}, ${
                    user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user?.firstName || user?.lastName || t('common.dashboard.user', 'User')
                }!`} 
                subtitle={t('common.dashboard.whatsHappening', "Here's what's happening with your challenges and progress")} 
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {stats.map((stat, index) => (
                    <StatsCard key={stat.label} stat={stat} index={index} loading={statsLoading || challengesLoading} />
                ))}
            </div>

            {/* Challenge Invitations */}
            {challengeInvitations.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-800/40 shadow-sm overflow-hidden">
                    <div className="p-4 sm:p-5 border-b border-amber-100 dark:border-amber-800/30 bg-amber-50/50 dark:bg-amber-900/10">
                        <div className="flex items-center gap-2">
                            <Mail className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                {t('common.dashboard.challengeInvitations', 'Challenge Invitations')}
                            </h2>
                            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 ml-auto">
                                {challengeInvitations.length}
                            </Badge>
                        </div>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {challengeInvitations.map((inv) => (
                            <div key={inv.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-slate-900 dark:text-white truncate">{inv.challengeTitle}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                                        {t('common.dashboard.invitedBy', 'Invited by')} {inv.organizationName}
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    className="bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 shrink-0"
                                    onClick={() => navigate(`/challenge/${inv.challengeId}`)}
                                >
                                    {t('common.dashboard.viewInvitation', 'View')}
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Active Challenges and Quick Links Section - Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Active Challenges - Takes 2 columns on large screens */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                    <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{t('common.dashboard.activeChallenges', 'Active Challenges')}</h2>
                                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t('common.dashboard.ongoingProjects', 'Your ongoing innovation projects')}</p>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-all duration-200 group self-start sm:self-auto"
                                onClick={() => setActiveView('challenges')}
                            >
                                {t('common.actions.viewAll', 'View All')}
                                <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition-transform duration-200" />
                            </Button>
                        </div>
                    </div>

                    <div className="p-4 sm:p-6">
                        {challengesLoading ? (
                            // Loading skeleton for recent challenges
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex items-center p-4 animate-pulse">
                                        <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl mr-4"></div>
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                                            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                                            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                                        </div>
                                        <div className="w-20 h-6 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                                    </div>
                                ))}
                            </div>
                        ) : recentChallenges.length > 0 ? (
                            <div className="space-y-3">
                                {recentChallenges.map((challenge) => (
                                    <RecentChallengeItem 
                                        key={challenge.id} 
                                        challenge={challenge} 
                                        onClick={() => setActiveView('challenge', challenge.id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                    <Trophy className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{t('common.dashboard.noActiveChallenges', 'No active challenges')}</h3>
                                <p className="text-slate-600 dark:text-slate-300 mb-4">{t('common.dashboard.startInnovationJourney', 'Start your innovation journey by joining a challenge')}</p>
                                <Button 
                                    onClick={() => setActiveView('challenges')}
                                    className="bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
                                >
                                    {t('common.dashboard.browseChallenges', 'Browse Challenges')}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Links - Takes 1 column on large screens */}
                <div className="lg:col-span-1">
                    <QuickLinks setActiveView={setActiveView} />
                </div>
            </div>
        </div>
    );
}

// Component for Recent Challenge List Item
function RecentChallengeItem({ challenge, onClick }) {
    const { t } = useI18n();
    return (
        <div 
            className="group flex items-center p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl cursor-pointer transition-all duration-200 border border-transparent hover:border-slate-200 dark:hover:border-slate-600/50"
            onClick={onClick}
        >
            <div className="w-12 h-12 rounded-xl overflow-hidden mr-4 flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow duration-200">
                <img 
                    src={challenge.image}
                    alt={challenge.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.onerror = null;
                        img.src = "/placeholder-challenge.jpg";
                    }}
                />
            </div>
            
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-white truncate group-hover:text-slate-800 dark:group-hover:text-slate-100 transition-colors duration-200">{challenge.title}</h3>
                    <Badge 
                        variant="outline" 
                        className={`ml-2 flex-shrink-0 text-xs ${
                            challenge.daysLeft > 0 
                                ? 'border-emerald-200 text-emerald-700 bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:bg-emerald-900/20' 
                                : 'border-red-200 text-red-700 bg-red-50 dark:border-red-800 dark:text-red-300 dark:bg-red-900/20'
                        }`}
                    >
                        {challenge.daysLeft > 0 ? `${challenge.daysLeft} ${t('common.dashboard.daysLeft', 'days left')}` : t('common.dashboard.ended', 'Ended')}
                    </Badge>
                </div>
                
                <div className="flex items-center text-xs text-slate-500 dark:text-slate-300 mb-3">
                    <span className="truncate font-medium">{challenge.organization}</span>
                    <span className="mx-2">•</span>
                    <div className="flex items-center">
                        <span className="font-medium">{challenge.progress}% {t('common.dashboard.complete', 'complete')}</span>
                    </div>
                </div>
                
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-300">
                        <span>{t('common.dashboard.progress', 'Progress')}</span>
                        <span>{challenge.progress}%</span>
                    </div>
                    <Progress 
                        value={challenge.progress} 
                        className="h-2 bg-slate-200 dark:bg-slate-700" 
                    />
                </div>
            </div>
        </div>
    );
}