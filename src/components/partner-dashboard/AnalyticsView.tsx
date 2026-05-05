import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';
import { useI18n } from '@/contexts/I18nContext';
import WelcomeSection from '../dashboard/WelcomeSection';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Users,
  CheckCircle,
  Download,
  Calendar,
  ArrowUp,
  ArrowDown,
  FileText,
  Clock,
  XCircle,
  Target,
} from 'lucide-react';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface AnalyticsViewProps {
  user: any;
}

const CHART_COLORS = {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  accent: '#ec4899',
  muted: '#6b7280',
};

const PIE_COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6'];

export default function AnalyticsView({ user }: AnalyticsViewProps) {
  const { actualTheme } = useTheme();
  const { t } = useI18n();
  const [timeRange, setTimeRange] = useState('all');
  const [loading, setLoading] = useState(true);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [user]);

  const fetchAnalyticsData = async () => {
    const orgId = user?.organization?.id;
    if (!orgId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const orgChallengesRef = collection(db, 'organizations', orgId, 'challenges');
      const orgChallengesSnapshot = await getDocs(orgChallengesRef);
      const challengeIds = orgChallengesSnapshot.docs.map(d => d.id);

      const challengesList: any[] = [];
      for (const challengeId of challengeIds) {
        const challengeDoc = await getDoc(doc(db, 'challenges', challengeId));
        if (challengeDoc.exists()) {
          challengesList.push({ id: challengeDoc.id, ...challengeDoc.data() });
        }
      }
      setChallenges(challengesList);

      if (challengesList.length > 0) {
        const allSubmissions: any[] = [];
        const batchSize = 10;
        for (let i = 0; i < challengeIds.length; i += batchSize) {
          const batch = challengeIds.slice(i, i + batchSize);
          const submissionsQuery = query(
            collection(db, 'submissions'),
            where('challengeId', 'in', batch)
          );
          const submissionsSnapshot = await getDocs(submissionsQuery);
          submissionsSnapshot.docs.forEach(d => {
            allSubmissions.push({ id: d.id, ...d.data() });
          });
        }
        setSubmissions(allSubmissions);
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubmissions = useMemo(() => {
    if (timeRange === 'all') return submissions;

    const now = new Date();
    let cutoff = new Date();
    switch (timeRange) {
      case '7d': cutoff.setDate(now.getDate() - 7); break;
      case '1m': cutoff.setMonth(now.getMonth() - 1); break;
      case '3m': cutoff.setMonth(now.getMonth() - 3); break;
      case '1y': cutoff.setFullYear(now.getFullYear() - 1); break;
    }

    return submissions.filter(s => {
      const submittedAt = s.submittedAt?.toDate?.() || new Date(s.submittedAt);
      return submittedAt >= cutoff;
    });
  }, [submissions, timeRange]);

  const stats = useMemo(() => {
    const totalSubmissions = filteredSubmissions.length;
    const scoredSubmissions = filteredSubmissions.filter(s => s.score != null && s.score > 0);
    const avgScore = scoredSubmissions.length > 0
      ? Math.round(scoredSubmissions.reduce((acc, s) => acc + (s.score || 0), 0) / scoredSubmissions.length)
      : 0;
    const totalParticipants = challenges.reduce((acc, c) => acc + (c.participants || 0), 0);
    const activeChallenges = challenges.filter(c => c.status === 'active' || c.status === 'published').length;
    const participationRate = activeChallenges > 0 && totalParticipants > 0
      ? Math.round((totalSubmissions / totalParticipants) * 100)
      : 0;
    const reviewedCount = filteredSubmissions.filter(s => s.status === 'reviewed').length;
    const completionRate = totalSubmissions > 0
      ? Math.round((reviewedCount / totalSubmissions) * 100)
      : 0;

    return { totalSubmissions, avgScore, participationRate, completionRate };
  }, [filteredSubmissions, challenges]);

  const submissionsOverTime = useMemo(() => {
    const monthMap: Record<string, number> = {};
    filteredSubmissions.forEach(s => {
      const date = s.submittedAt?.toDate?.() || new Date(s.submittedAt);
      if (!date || isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthMap[key] = (monthMap[key] || 0) + 1;
    });

    return Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => {
        const [y, m] = month.split('-');
        const label = new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        return { month: label, submissions: count };
      });
  }, [filteredSubmissions]);

  const challengePerformance = useMemo(() => {
    return challenges
      .map(c => {
        const challengeSubs = filteredSubmissions.filter(s => s.challengeId === c.id);
        const scored = challengeSubs.filter(s => s.score != null && s.score > 0);
        return {
          name: (c.title || c.name || 'Untitled').substring(0, 20),
          submissions: challengeSubs.length,
          avgScore: scored.length > 0
            ? Math.round(scored.reduce((acc, s) => acc + s.score, 0) / scored.length)
            : 0,
        };
      })
      .filter(c => c.submissions > 0)
      .sort((a, b) => b.submissions - a.submissions)
      .slice(0, 8);
  }, [challenges, filteredSubmissions]);

  const scoreDistribution = useMemo(() => {
    const ranges = [
      { range: t('common.partner.analyticsRange0to20', '0-20'), min: 0, max: 20, count: 0 },
      { range: t('common.partner.analyticsRange21to40', '21-40'), min: 21, max: 40, count: 0 },
      { range: t('common.partner.analyticsRange41to60', '41-60'), min: 41, max: 60, count: 0 },
      { range: t('common.partner.analyticsRange61to80', '61-80'), min: 61, max: 80, count: 0 },
      { range: t('common.partner.analyticsRange81to100', '81-100'), min: 81, max: 100, count: 0 },
    ];

    filteredSubmissions.forEach(s => {
      if (s.score == null) return;
      const score = s.score;
      for (const r of ranges) {
        if (score >= r.min && score <= r.max) {
          r.count++;
          break;
        }
      }
    });

    return ranges;
  }, [filteredSubmissions, t]);

  const submissionStatusData = useMemo(() => {
    const pending = filteredSubmissions.filter(s => !s.status || s.status === 'pending').length;
    const reviewed = filteredSubmissions.filter(s => s.status === 'reviewed').length;
    const rejected = filteredSubmissions.filter(s => s.status === 'rejected').length;

    return [
      { name: t('common.partner.analyticsPending', 'Pending'), value: pending, color: CHART_COLORS.warning },
      { name: t('common.partner.analyticsReviewed', 'Reviewed'), value: reviewed, color: CHART_COLORS.success },
      { name: t('common.partner.analyticsRejected', 'Rejected'), value: rejected, color: CHART_COLORS.danger },
    ].filter(d => d.value > 0);
  }, [filteredSubmissions, t]);

  const participationTypeData = useMemo(() => {
    const teams = filteredSubmissions.filter(s => s.teamId || s.teamName).length;
    const individuals = filteredSubmissions.length - teams;

    return [
      { name: t('common.partner.analyticsTeams', 'Teams'), value: teams, color: CHART_COLORS.primary },
      { name: t('common.partner.analyticsIndividuals', 'Individuals'), value: individuals, color: CHART_COLORS.secondary },
    ].filter(d => d.value > 0);
  }, [filteredSubmissions, t]);

  const countryData = useMemo(() => {
    const countryMap: Record<string, number> = {};
    filteredSubmissions.forEach(s => {
      const country = s.country || s.userCountry || s.location || 'Unknown';
      countryMap[country] = (countryMap[country] || 0) + 1;
    });

    return Object.entries(countryMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([name, value]) => ({ name, value }));
  }, [filteredSubmissions]);

  const gridStroke = actualTheme === 'dark' ? '#334155' : '#e2e8f0';
  const axisStroke = actualTheme === 'dark' ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    backgroundColor: actualTheme === 'dark' ? '#1e293b' : '#ffffff',
    border: `1px solid ${actualTheme === 'dark' ? '#334155' : '#e2e8f0'}`,
    borderRadius: '12px',
    color: actualTheme === 'dark' ? '#f1f5f9' : '#1e293b',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
  };

  const cardClass = cn(
    'rounded-2xl border shadow-sm transition-all duration-200 hover:shadow-md',
    actualTheme === 'dark'
      ? 'bg-slate-900/80 border-slate-800/60'
      : 'bg-white border-slate-200/60'
  );

  const statCards = [
    {
      label: t('common.partner.analyticsTotalSubmissions', 'Total Submissions'),
      value: stats.totalSubmissions,
      icon: FileText,
      color: 'text-indigo-500',
      bg: actualTheme === 'dark' ? 'bg-indigo-500/10' : 'bg-indigo-50',
      ringColor: 'ring-indigo-500/20',
    },
    {
      label: t('common.partner.analyticsAvgScore', 'Average Score'),
      value: stats.avgScore,
      suffix: '/100',
      icon: Target,
      color: 'text-violet-500',
      bg: actualTheme === 'dark' ? 'bg-violet-500/10' : 'bg-violet-50',
      ringColor: 'ring-violet-500/20',
    },
    {
      label: t('common.partner.analyticsParticipationRate', 'Participation Rate'),
      value: `${stats.participationRate}%`,
      icon: Users,
      color: 'text-emerald-500',
      bg: actualTheme === 'dark' ? 'bg-emerald-500/10' : 'bg-emerald-50',
      ringColor: 'ring-emerald-500/20',
    },
    {
      label: t('common.partner.analyticsCompletionRate', 'Completion Rate'),
      value: `${stats.completionRate}%`,
      icon: CheckCircle,
      color: 'text-amber-500',
      bg: actualTheme === 'dark' ? 'bg-amber-500/10' : 'bg-amber-50',
      ringColor: 'ring-amber-500/20',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const hasData = submissions.length > 0 || challenges.length > 0;

  return (
    <div className="space-y-6">
      <WelcomeSection
        title={t('common.partner.analyticsTitle', 'Challenge Analytics')}
        subtitle={t('common.partner.analyticsSubtitle', 'Comprehensive insights into your challenge performance and participant demographics')}
      />

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs font-medium">
            {challenges.length} {t('common.partner.challenges', 'Challenges')}
          </Badge>
          <Badge variant="secondary" className="text-xs font-medium">
            {submissions.length} {t('common.partner.analyticsTotalSubmissions', 'Total Submissions')}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px] h-9 rounded-xl text-sm">
              <Calendar className="mr-2 h-3.5 w-3.5 opacity-60" />
              <SelectValue placeholder={t('common.partner.analyticsTimeRange', 'Time Range')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">{t('common.partner.analyticsLast7Days', 'Last 7 days')}</SelectItem>
              <SelectItem value="1m">{t('common.partner.analyticsLastMonth', 'Last month')}</SelectItem>
              <SelectItem value="3m">{t('common.partner.analyticsLast3Months', 'Last 3 months')}</SelectItem>
              <SelectItem value="1y">{t('common.partner.analyticsLastYear', 'Last year')}</SelectItem>
              <SelectItem value="all">{t('common.partner.analyticsAllTime', 'All time')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!hasData ? (
        <Card className={cn(cardClass, 'p-12')}>
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <div className={cn(
              'p-4 rounded-2xl',
              actualTheme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'
            )}>
              <BarChart3 className="h-10 w-10 text-slate-400" />
            </div>
            <div>
              <h3 className={cn(
                'text-lg font-semibold',
                actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
              )}>
                {t('common.partner.analyticsNoData', 'No analytics data available yet')}
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md">
                {t('common.partner.analyticsNoDataDesc', 'Analytics will appear here once your challenges receive submissions')}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((stat) => (
              <div key={stat.label} className={cn(cardClass, 'p-5')}>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {stat.label}
                    </p>
                    <div className="flex items-baseline gap-1">
                      <span className={cn(
                        'text-2xl font-bold tracking-tight',
                        actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                      )}>
                        {stat.value}
                      </span>
                      {stat.suffix && (
                        <span className="text-sm text-slate-400">{stat.suffix}</span>
                      )}
                    </div>
                  </div>
                  <div className={cn('p-2.5 rounded-xl ring-1', stat.bg, stat.ringColor)}>
                    <stat.icon className={cn('h-5 w-5', stat.color)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Submissions Over Time */}
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="h-4 w-4 text-indigo-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsSubmissionsOverTime', 'Submissions Over Time')}
                </h3>
              </div>
              <div className="h-[280px]">
                {submissionsOverTime.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={submissionsOverTime}>
                      <defs>
                        <linearGradient id="submissionsGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="month" stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Area
                        type="monotone"
                        dataKey="submissions"
                        stroke={CHART_COLORS.primary}
                        strokeWidth={2.5}
                        fill="url(#submissionsGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart message={t('common.partner.analyticsNoData', 'No data')} theme={actualTheme} />
                )}
              </div>
            </div>

            {/* Challenge Performance */}
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="h-4 w-4 text-violet-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsChallengePerformance', 'Challenge Performance')}
                </h3>
              </div>
              <div className="h-[280px]">
                {challengePerformance.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={challengePerformance} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                      <XAxis type="number" stroke={axisStroke} fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        stroke={axisStroke}
                        fontSize={11}
                        width={80}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="submissions" fill={CHART_COLORS.primary} radius={[0, 6, 6, 0]} barSize={18} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart message={t('common.partner.analyticsNoData', 'No data')} theme={actualTheme} />
                )}
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Score Distribution */}
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <Target className="h-4 w-4 text-emerald-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsScoreDistribution', 'Score Distribution')}
                </h3>
              </div>
              <div className="h-[240px]">
                {scoreDistribution.some(d => d.count > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scoreDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="range" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                        {scoreDistribution.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={[
                              CHART_COLORS.danger,
                              CHART_COLORS.warning,
                              CHART_COLORS.info,
                              CHART_COLORS.success,
                              CHART_COLORS.primary,
                            ][index]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart message={t('common.partner.analyticsNoData', 'No data')} theme={actualTheme} />
                )}
              </div>
            </div>

            {/* Submission Status */}
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <CheckCircle className="h-4 w-4 text-amber-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsSubmissionStatus', 'Submission Status')}
                </h3>
              </div>
              <div className="h-[240px]">
                {submissionStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={submissionStatusData}
                        cx="50%"
                        cy="45%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {submissionStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        iconSize={8}
                        formatter={(value: string) => (
                          <span className={cn(
                            'text-xs',
                            actualTheme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                          )}>{value}</span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart message={t('common.partner.analyticsNoData', 'No data')} theme={actualTheme} />
                )}
              </div>
            </div>

            {/* Participation Type */}
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <Users className="h-4 w-4 text-pink-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsParticipationType', 'Participation Type')}
                </h3>
              </div>
              <div className="h-[240px]">
                {participationTypeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={participationTypeData}
                        cx="50%"
                        cy="45%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {participationTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        iconSize={8}
                        formatter={(value: string) => (
                          <span className={cn(
                            'text-xs',
                            actualTheme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                          )}>{value}</span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChart message={t('common.partner.analyticsNoData', 'No data')} theme={actualTheme} />
                )}
              </div>
            </div>
          </div>

          {/* Demographics Section */}
          {countryData.length > 0 && (
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <Users className="h-4 w-4 text-blue-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsParticipantsByCountry', 'Participants by Country')}
                </h3>
              </div>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={countryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="name" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                      {countryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Top Challenges Table */}
          {challengePerformance.length > 0 && (
            <div className={cn(cardClass, 'p-6')}>
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="h-4 w-4 text-indigo-500" />
                <h3 className={cn(
                  'text-sm font-semibold',
                  actualTheme === 'dark' ? 'text-white' : 'text-slate-900'
                )}>
                  {t('common.partner.analyticsTopChallenges', 'Top Performing Challenges')}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={cn(
                      'border-b text-xs font-medium uppercase tracking-wider',
                      actualTheme === 'dark' ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
                    )}>
                      <th className="text-left py-3 px-4">{t('common.partner.challenges', 'Challenge')}</th>
                      <th className="text-center py-3 px-4">{t('common.partner.analyticsSubmissionCount', 'Submissions')}</th>
                      <th className="text-center py-3 px-4">{t('common.partner.analyticsAvgScoreShort', 'Avg Score')}</th>
                      <th className="text-right py-3 px-4">{t('common.partner.analyticsEngagement', 'Engagement')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {challengePerformance.map((challenge, index) => {
                      const maxSubs = Math.max(...challengePerformance.map(c => c.submissions));
                      const engagementPct = maxSubs > 0 ? Math.round((challenge.submissions / maxSubs) * 100) : 0;
                      return (
                        <tr
                          key={index}
                          className={cn(
                            'border-b transition-colors',
                            actualTheme === 'dark'
                              ? 'border-slate-800/50 hover:bg-slate-800/30'
                              : 'border-slate-100 hover:bg-slate-50/50'
                          )}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                'h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold',
                                index === 0
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                  : index === 1
                                    ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                    : index === 2
                                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400'
                                      : 'bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                              )}>
                                #{index + 1}
                              </div>
                              <span className={cn(
                                'font-medium text-sm',
                                actualTheme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                              )}>
                                {challenge.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant="secondary" className="text-xs font-semibold">
                              {challenge.submissions}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={cn(
                              'text-sm font-medium',
                              challenge.avgScore >= 70 ? 'text-emerald-600 dark:text-emerald-400' :
                              challenge.avgScore >= 40 ? 'text-amber-600 dark:text-amber-400' :
                              'text-slate-500'
                            )}>
                              {challenge.avgScore > 0 ? challenge.avgScore : '—'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-20 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                                  style={{ width: `${engagementPct}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-500 w-8 text-right">{engagementPct}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EmptyChart({ message, theme }: { message: string; theme: string | undefined }) {
  return (
    <div className="h-full flex items-center justify-center">
      <p className={cn(
        'text-sm',
        theme === 'dark' ? 'text-slate-500' : 'text-slate-400'
      )}>
        {message}
      </p>
    </div>
  );
}
