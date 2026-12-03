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

// A row (caption left, figure right) on phones, so three stats do not fill a whole screen; a centred stack from `sm`.
const CARD =
  'flex min-h-[76px] items-center justify-between gap-4 px-6 py-4 sm:min-h-[132px] sm:justify-center sm:gap-0 sm:px-4 sm:py-7 sm:text-center';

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
      <Section className="!pt-10 md:!pt-24">
        <div className={cn('mx-auto grid gap-3 sm:gap-5', GRID[3])} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <SiteCard key={i} padded={false} className={cn(CARD, 'flex-row-reverse sm:flex-col')}>
              <Shimmer className="h-8 w-24 sm:h-11" />
              <Shimmer className="h-3 w-28 sm:mt-4" />
            </SiteCard>
          ))}
        </div>
      </Section>
    );
  }

  // A stat that is still zero is left out rather than shown as "0+".
  const stats = [
    { key: 'challenges', raw: challengesCount, display: `${challengesCount}+`, label: t('common.challenges.title', 'Challenges') },
    { key: 'developers', raw: developersCount, display: `${devStats.value}${devStats.suffix}`, label: t('common.site.live.statBuilders', 'Builders') },
    { key: 'prizes', raw: prizesCount, display: `$${prizeStats.value}${prizeStats.suffix}`, label: t('common.site.live.statPrizes', 'Prize money') },
  ].filter((stat) => stat.raw > 0);

  if (stats.length === 0) return null;

  return (
    <Section className="!pt-10 md:!pt-24">
      <dl className={cn('mx-auto grid gap-3 sm:gap-5', GRID[stats.length as 1 | 2 | 3])}>
        {stats.map((stat) => (
          <SiteCard key={stat.key} padded={false} className={cn(CARD, 'sm:flex-col-reverse')}>
            <MonoLabel as="dt" className="min-w-0 sm:mt-3">
              {stat.label}
            </MonoLabel>
            <dd className="text-[2rem] font-semibold sm:text-[2.75rem] leading-none tracking-[-0.04em] tabular-nums text-site-ink">{stat.display}</dd>
          </SiteCard>
        ))}
      </dl>
    </Section>
  );
}
