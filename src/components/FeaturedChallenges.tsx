import { HackathonCard, LiveBlock } from '@/components/HackathonCard';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { formatCurrency } from '@/lib/currency';
import { useI18n } from '@/contexts/I18nContext';

export default function FeaturedChallenges() {
  const { t } = useI18n();
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedChallenges = async () => {
      try {
        const challengesRef = collection(db, 'challenges');
        // Fetch only active and public challenges
        const featuredQuery = query(
          challengesRef,
          where('status', '==', 'active'),
          where('visibility', '==', 'public'),
          orderBy('createdAt', 'desc')
        );
        
        const querySnapshot = await getDocs(featuredQuery);
        const allChallenges = querySnapshot.docs.map(doc => {
          const data = doc.data();

          // Calculate days left based on deadline
          const deadline = data.deadline ? new Date(data.deadline) : null;
          const today = new Date();
          // null = no deadline set
          const daysLeft: number | null = deadline ?
            Math.max(0, Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))) :
            null;

          return {
            id: doc.id,
            challengeId: doc.id,
            title: data.title || t('common.marketing.unnamedChallenge', 'Unnamed challenge'),
            organizer: data.companyInfo?.name || t('common.marketing.unknownOrganization', 'Unknown Organization'),
            prize: data.total_prize ? formatCurrency(data.total_prize, data.currency) : t('common.marketing.noPrize', 'No prize'),
            participants: data.participants || 0,
            daysLeft: daysLeft,
            image: data.coverImageUrl || '/placeholder.svg',
            deadline: deadline,
            hasDeadlinePassed: deadline ? deadline < today : false
          };
        });

        // Filter out challenges where deadline has passed, then sort by participants and take top 3
        const activeChallenges = allChallenges.filter(challenge => !challenge.hasDeadlinePassed);
        const featuredHackathons = activeChallenges
          .sort((a, b) => b.participants - a.participants)
          .slice(0, 3);
        
        setHackathons(featuredHackathons);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching featured challenges:', error);
        setLoading(false);
      }
    };

    fetchFeaturedChallenges();
  }, []);

  // Don't render section if there are no challenges and loading is complete
  if (!loading && hackathons.length === 0) {
    return null;
  }

  return (
    <LiveBlock
      title={t('common.site.live.challengesTitle', 'Open challenges')}
      viewAllTo="/challenges"
      viewAllLabel={t('common.site.live.viewAllChallenges', 'View all challenges')}
      loading={loading}
      media
    >
      {hackathons.map((hackathon) => (
        <HackathonCard key={hackathon.id} {...hackathon} />
      ))}
    </LiveBlock>
  );
}
