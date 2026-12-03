import { Landmark, Sprout, HeartPulse, Leaf, GraduationCap, Building, Truck, Bot, Shapes } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from './SectionHeading';

/**
 * Example problem areas. Purely illustrative: organizers set their own categories when creating a challenge.
 */
export function ChallengeThemes() {
  const { t } = useI18n();

  const themes = [
    { icon: Landmark, label: t('common.landing.themes.fintech', 'FinTech & financial inclusion') },
    { icon: Sprout, label: t('common.landing.themes.agritech', 'AgriTech & food security') },
    { icon: HeartPulse, label: t('common.landing.themes.health', 'HealthTech') },
    { icon: Leaf, label: t('common.landing.themes.climate', 'Climate & clean energy') },
    { icon: GraduationCap, label: t('common.landing.themes.education', 'EdTech & skills') },
    { icon: Building, label: t('common.landing.themes.cities', 'Smart cities & GovTech') },
    { icon: Truck, label: t('common.landing.themes.logistics', 'Logistics & mobility') },
    { icon: Bot, label: t('common.landing.themes.ai', 'AI & data for good') },
  ];

  return (
    <LandingSection muted>
      <SectionHeading
        badge={t('common.landing.themes.badge', 'Problems worth solving')}
        icon={Shapes}
        titleLine1={t('common.landing.themes.title1', 'Challenges that matter')}
        titleLine2={t('common.landing.themes.title2', 'for Africa and beyond')}
        subtitle={t(
          'common.landing.themes.subtitle',
          'Organizations bring their real-world problems. These are some of the areas challenges can cover.'
        )}
      />
      <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
        {themes.map((theme) => (
          <div
            key={theme.label}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-card/60 text-sm font-medium text-foreground"
          >
            <theme.icon className="w-4 h-4 text-accent" />
            {theme.label}
          </div>
        ))}
      </div>
    </LandingSection>
  );
}
