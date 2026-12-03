import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, User } from 'lucide-react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { formatCurrency } from '@/lib/currency';
import { Skeleton } from '@/components/ui/skeleton';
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
    <section className="relative py-24 bg-background overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-tech-grid opacity-[0.01]" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium">
            <Trophy className="w-4 h-4" />
            {t('common.landing.winnersTitle', 'Recent Winners')}
          </div>
          <p className="text-lg text-muted-foreground">
            {t('common.landing.winnersSubtitle', 'Innovators building solutions that shape the future')}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {loading
            ? [...Array(3)].map((_, i) => (
                <div key={i} className="rounded-xl border border-border bg-card/50 p-6">
                  <Skeleton className="w-16 h-16 rounded-full mx-auto mb-4 bg-muted" />
                  <Skeleton className="h-4 w-1/2 mx-auto mb-2 bg-muted" />
                  <Skeleton className="h-4 w-3/4 mx-auto bg-muted" />
                </div>
              ))
            : winners.map((winner) => (
                <Link
                  key={winner.key}
                  to={`/challenge/${winner.challengeId}`}
                  className="block rounded-xl border border-border bg-card/50 backdrop-blur-sm p-6 text-center hover:border-accent/30 hover:shadow-lg transition-all duration-200"
                >
                  <div className="w-16 h-16 rounded-full bg-accent/10 mx-auto mb-4 flex items-center justify-center">
                    {winner.isTeam ? (
                      <Users className="w-7 h-7 text-accent" />
                    ) : (
                      <User className="w-7 h-7 text-accent" />
                    )}
                  </div>
                  <div className="text-xs font-medium text-accent uppercase tracking-wider mb-1">
                    {t('common.landing.grandPrizeWinner', 'Grand Prize Winner')}
                  </div>
                  {winner.winnerName && (
                    <h3 className="font-semibold text-foreground mb-1">{winner.winnerName}</h3>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{winner.projectTitle}</p>
                  <p className="text-xs text-muted-foreground/80">{winner.challengeTitle}</p>
                  {winner.prize && <p className="text-sm font-medium text-accent mt-2">{winner.prize}</p>}
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
