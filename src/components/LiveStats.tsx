import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PublicStats } from '@/types/stats';
import { useI18n } from '@/contexts/I18nContext';
import { SHOW_LIVE_DATA } from '@/config/features';
import { cn } from '@/lib/utils';
import { MonoLabel, Section, Shimmer, SiteCard } from '@/components/site';

const GRID = {
  1: 'max-w-[290px] grid-cols-1',
  2: 'max-w-[600px] grid-cols-1 sm:grid-cols-2',
  3: 'max-w-[910px] grid-cols-1 sm:grid-cols-3',
} as const;

const CARD = 'flex min-h-[132px] flex-col items-center justify-center px-4 py-7 text-center';

/**
 * Platform totals as stat cards. Reads the same `stats/public` document the hero stats used.
 * Renders nothing when live data is off, the read fails, or every value is zero.
 */
export function LiveStats() {
  const { t } = useI18n();
  const [publicStats, setPublicStats] = useState<PublicStats>({});
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicStats = async () => {
      try {
        const statsDocRef = doc(db, 'stats', 'public');
        const statsSnapshot = await getDoc(statsDocRef);

        if (statsSnapshot.exists()) {
          setPublicStats(statsSnapshot.data() as PublicStats);
        }
      } catch (err) {
        console.error('Error fetching public stats:', err);
      } finally {
        setStatsLoading(false);
      }
    };

    if (SHOW_LIVE_DATA) fetchPublicStats();
  }, []);

  if (!SHOW_LIVE_DATA) return null;

  // Get stat values with fallbacks
  const challengesCount = publicStats.challenges?.value ?? 0;
  const developersCount = publicStats.developers?.value ?? 0;
  const prizesCount = publicStats.prizes?.value ?? 0;

  // Format large numbers for display
  const formatDevelopers = (num: number) => {
    if (num >= 1000) return { value: Math.floor(num / 1000), suffix: 'K+' };
    return { value: num, suffix: '+' };
  };

  const formatPrizes = (num: number) => {
    if (num >= 1000000) return { value: Math.floor(num / 1000000), suffix: 'M+' };
    if (num >= 1000) return { value: Math.floor(num / 1000), suffix: 'K+' };
    return { value: num, suffix: '+' };
  };

  const devStats = formatDevelopers(developersCount);
  const prizeStats = formatPrizes(prizesCount);

  if (statsLoading) {
    return (
      <Section>
        <div className={cn('mx-auto grid gap-5', GRID[3])} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <SiteCard key={i} padded={false} className={CARD}>
              <Shimmer className="h-11 w-24" />
              <Shimmer className="mt-4 h-3 w-28" />
            </SiteCard>
          ))}
        </div>
      </Section>
    );
  }

  // A stat that is still zero is left out rather than shown as "0+".
  const stats = [
    { key: 'challenges', raw: challengesCount, display: `${challengesCount}+`, label: t('common.challenges.title', 'Challenges') },
    { key: 'developers', raw: developersCount, display: `${devStats.value}${devStats.suffix}`, label: t('common.marketing.heroDevelopersLabel', 'Developers') },
    { key: 'prizes', raw: prizesCount, display: `$${prizeStats.value}${prizeStats.suffix}`, label: t('common.challenges.rewards', 'Prizes') },
  ].filter((stat) => stat.raw > 0);

  if (stats.length === 0) return null;

  return (
    <Section>
      <dl className={cn('mx-auto grid gap-5', GRID[stats.length as 1 | 2 | 3])}>
        {stats.map((stat) => (
          <SiteCard key={stat.key} padded={false} className={cn(CARD, 'flex-col-reverse')}>
            <MonoLabel as="dt" className="mt-3">
              {stat.label}
            </MonoLabel>
            <dd className="text-[2.75rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-site-ink">{stat.display}</dd>
          </SiteCard>
        ))}
      </dl>
    </Section>
  );
}
