import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';

interface PartnerItem {
  key: string;
  name: string;
  logoUrl: string | null;
  label: string;
}

// Below this count the marquee would just repeat the same few names, so show a static row instead.
const MIN_FOR_MARQUEE = 5;

function PartnerTile({ partner }: { partner: PartnerItem }) {
  return (
    <div className="px-6 py-4 rounded-lg border border-border bg-card hover:bg-accent/5 transition-all duration-200 min-w-[200px] text-center">
      {partner.logoUrl && (
        <img src={partner.logoUrl} alt="" className="h-8 w-auto max-w-[120px] mx-auto mb-2 object-contain" />
      )}
      <div className="text-lg font-semibold text-foreground group-hover:text-accent transition-colors">
        {partner.name}
      </div>
      <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wide">
        {partner.label}
      </div>
    </div>
  );
}

// Clean marquee row with minimal styling
function MarqueeRow({ partners, speed = 20, reverse = false }: { partners: PartnerItem[]; speed?: number; reverse?: boolean }) {
  // Triple the array for seamless effect
  const fullPartners = [...partners, ...partners, ...partners];

  // Animation direction
  const animationProps = reverse
    ? { x: ['-100%', '0%'] }
    : { x: ['0%', '-100%'] };

  return (
    <div className="relative overflow-hidden py-4">
      {/* Gradient masks */}
      <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent via-transparent to-background pointer-events-none z-20" />
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent pointer-events-none z-20" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent pointer-events-none z-20" />
      
      <motion.div
        className="flex gap-8 py-4"
        animate={animationProps}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: 'loop',
            duration: speed,
            ease: 'linear',
          },
        }}
      >
        {fullPartners.map((partner, idx) => (
          <div
            key={`${partner.key}-${idx}-${reverse ? 'reverse' : 'normal'}`}
            className="flex-shrink-0 group"
          >
            <PartnerTile partner={partner} />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function Partners() {
  const { t } = useI18n();
  const [orgs, setOrgs] = useState<{ key: string; name: string; logoUrl: string | null; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real partners = organizations that host public challenges on the platform.
    const fetchPartners = async () => {
      try {
        const snapshot = await getDocs(
          query(collection(db, 'challenges'), where('visibility', '==', 'public'), limit(200))
        );
        const byOrg = new Map<string, { name: string; logoUrl: string | null; count: number }>();
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.status === 'draft') return;
          const name: string | undefined = data.companyInfo?.name?.trim();
          if (!name) return;
          const key: string = data.organizationId || name.toLowerCase();
          const existing = byOrg.get(key);
          if (existing) {
            existing.count += 1;
            if (!existing.logoUrl && data.companyInfo?.logoUrl) existing.logoUrl = data.companyInfo.logoUrl;
          } else {
            byOrg.set(key, { name, logoUrl: data.companyInfo?.logoUrl || null, count: 1 });
          }
        });
        setOrgs(
          Array.from(byOrg.entries())
            .sort((a, b) => b[1].count - a[1].count)
            .map(([key, org]) => ({ key, ...org }))
        );
      } catch (error) {
        console.error('Error fetching partners:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPartners();
  }, []);

  const partners: PartnerItem[] = orgs.map((org) => ({
    key: org.key,
    name: org.name,
    logoUrl: org.logoUrl,
    label:
      org.count === 1
        ? t('common.landing.partnerOneChallenge', '1 challenge hosted')
        : t('common.landing.partnerChallengesHosted', '{{count}} challenges hosted').replace('{{count}}', String(org.count)),
  }));

  if (loading || partners.length === 0) {
    return null;
  }

  return (
    <section className="relative py-20 overflow-hidden">
      {/* Clean Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-tech-grid opacity-[0.01]" />
      </div>

      {/* Header */}
      <div className="container mx-auto px-4 relative z-10 mb-12">
        <div
          className="max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium">
            <Building2 className="w-4 h-4" />
            {t('common.marketing.partnersBadge', 'Strategic Partners')}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
            <span className="gradient-text">{t('common.marketing.partnersTitleLine1', "Powered by Africa's")}</span>
            <br />
            <span className="gradient-text-primary">{t('common.marketing.partnersTitleLine2', 'Innovation Leaders')}</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed text-pretty">
            {t('common.marketing.partnersSubtitle', 'Collaborating with visionary organizations to build the future of technology across East Africa and beyond')}
          </p>
        </div>
      </div>

      {/* Marquee */}
      <div
        className="relative z-10"
      >
        {partners.length >= MIN_FOR_MARQUEE ? (
          <MarqueeRow partners={partners} speed={45} reverse={false} />
        ) : (
          <div className="container mx-auto px-4 flex flex-wrap justify-center gap-6 py-4">
            {partners.map((partner) => (
              <div key={partner.key} className="group">
                <PartnerTile partner={partner} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
