import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { formatCurrency } from '@/lib/currency';
import { CardFacts, LiveBlock, LiveCard, LiveCardTitle, type CardFact } from '@/components/HackathonCard';
import { MonoLabel, StatusTag } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';

interface AwardEntry {
  submissionId?: string;
  projectId?: string;
  participantName?: string;
  participantType?: string;
  projectTitle?: string;
  prize?: number;
}

interface Winner {
  key: string;
  challengeId: string;
  challengeTitle: string;
  winnerName: string;
  isTeam: boolean;
  projectTitle: string;
  prize: string | null;
  releasedAt: number;
}

const MAX_WINNERS = 3;

/**
 * Shows first-place winners from public challenges whose results have been released.
 * Renders nothing when there are no released results yet.
 */
export default function RecentWinners() {
  const { t } = useI18n();
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWinners = async () => {
      try {
        // Equality-only filters: no composite index required. Sorted client-side.
        const winnersQuery = query(
          collection(db, 'challenges'),
          where('visibility', '==', 'public'),
          where('status', '==', 'completed'),
          limit(50)
        );
        const snapshot = await getDocs(winnersQuery);

        const list: Winner[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const first: AwardEntry | null | undefined = data.awards?.first;
          if (!data.scoresReleased || !first || !first.projectTitle) return;

          list.push({
            key: docSnap.id,
            challengeId: docSnap.id,
            challengeTitle: data.title || '',
            winnerName: first.participantName || '',
            isTeam: first.participantType === 'team',
            projectTitle: first.projectTitle,
            prize: first.prize && first.prize > 0 ? formatCurrency(first.prize, data.currency) : null,
            releasedAt: data.scoresReleasedAt?.seconds ?? data.createdAt?.seconds ?? 0,
          });
        });

        list.sort((a, b) => b.releasedAt - a.releasedAt);
        setWinners(list.slice(0, MAX_WINNERS));
      } catch (error) {
        console.error('Error fetching recent winners:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWinners();
  }, []);

  if (!loading && winners.length === 0) {
    return null;
  }

  return (
    <LiveBlock title={t('common.site.live.winnersTitle', 'Latest winners')} loading={loading}>
      {winners.map((winner) => {
        const facts: CardFact[] = [];
        if (winner.winnerName) {
          facts.push({
            label: winner.isTeam ? t('common.site.live.team', 'Team') : t('common.site.live.builder', 'Builder'),
            value: winner.winnerName,
          });
        }
        if (winner.prize) facts.push({ label: t('common.site.live.prize', 'Prize'), value: winner.prize });

        return (
          <LiveCard key={winner.key} to={`/challenge/${winner.challengeId}`}>
            <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-1 sm:px-2 sm:pt-2">
              <div className="mb-5">
                <StatusTag tone="accent">
                  <Trophy className="size-3" aria-hidden="true" />
                  {t('common.site.live.firstPlace', 'First place')}
                </StatusTag>
              </div>
              <LiveCardTitle>{winner.projectTitle}</LiveCardTitle>
              {winner.challengeTitle && (
                <MonoLabel as="p" className="mt-3 line-clamp-2 [overflow-wrap:anywhere]">
                  {winner.challengeTitle}
                </MonoLabel>
              )}
              <div className="min-h-6 flex-1" />
              <CardFacts facts={facts} />
            </div>
          </LiveCard>
        );
      })}
    </LiveBlock>
  );
}
