import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';
import { MonoLabel, Section } from '@/components/site';

// The row stays quiet: more names than this would wrap into a wall of logos.
const MAX_PARTNERS = 8;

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

  const partners = orgs.slice(0, MAX_PARTNERS);

  if (loading || partners.length === 0) {
    return null;
  }

  return (
    <Section className="!pt-12 md:!pt-16">
      <MonoLabel as="p" className="text-center">
        {t('common.site.live.partnersCaption', 'Organizations hosting challenges')}
      </MonoLabel>
      <ul className="mx-auto mt-6 flex max-w-5xl flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10 sm:gap-y-5 md:gap-x-14">
        {partners.map((partner) => (
          <li key={partner.key} className="flex h-10 min-w-0 max-w-full items-center">
            <PartnerMark name={partner.name} logoUrl={partner.logoUrl} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** A dimmed greyscale logo; the organization's name in type when there is no logo or it fails to load. */
function PartnerMark({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {logoUrl && !failed && (
        <img
          src={logoUrl}
          alt=""
          decoding="async"
          onError={() => setFailed(true)}
          className="h-6 w-auto max-w-[96px] sm:h-7 shrink-0 rounded-md object-contain opacity-75 grayscale"
        />
      )}
      <span className="max-w-[16rem] truncate text-base font-semibold tracking-tight text-site-body sm:text-xl">{name}</span>
    </span>
  );
}
