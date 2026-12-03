import { MapPin, Scale, Coins, Languages, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from './SectionHeading';

/** Reasons to choose GenLink. Each point reflects how the platform actually works today. */
export function WhyGenLink() {
  const { t } = useI18n();

  const reasons = [
    {
      icon: MapPin,
      title: t('common.landing.why.africaTitle', 'Built for Africa'),
      description: t(
        'common.landing.why.africaDesc',
        'Made in Kigali for the African innovation ecosystem, with the local context in mind.'
      ),
    },
    {
      icon: Scale,
      title: t('common.landing.why.judgingTitle', 'Transparent judging'),
      description: t(
        'common.landing.why.judgingDesc',
        'Evaluation criteria and judges are published on each challenge, and results are announced openly.'
      ),
    },
    {
      icon: Coins,
      title: t('common.landing.why.currencyTitle', 'Local currencies'),
      description: t(
        'common.landing.why.currencyDesc',
        'Prizes can be set in RWF, KES, NGN, UGX, TZS, GHS, ZAR, USD and more.'
      ),
    },
    {
      icon: Languages,
      title: t('common.landing.why.languagesTitle', 'Your language'),
      description: t(
        'common.landing.why.languagesDesc',
        'Use GenLink in English, French, Kinyarwanda or Swahili.'
      ),
    },
  ];

  return (
    <LandingSection>
      <SectionHeading
        badge={t('common.landing.why.badge', 'Why GenLink')}
        icon={ShieldCheck}
        titleLine1={t('common.landing.why.title1', 'Designed around')}
        titleLine2={t('common.landing.why.title2', 'fairness and access')}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {reasons.map((r) => (
          <div key={r.title} className="text-center px-2">
            <div className="w-14 h-14 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-5">
              <r.icon className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">{r.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{r.description}</p>
          </div>
        ))}
      </div>
    </LandingSection>
  );
}
