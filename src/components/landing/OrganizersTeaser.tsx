import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection } from './SectionHeading';

/** Short pitch for organizations on the home page; the full story lives on /organizers. */
export function OrganizersTeaser() {
  const { t } = useI18n();

  const points = [
    t('common.landing.orgTeaser.point1', 'Public, unlisted or invite-only challenges'),
    t('common.landing.orgTeaser.point2', 'Submissions, judging and scoring in one dashboard'),
    t('common.landing.orgTeaser.point3', 'Prize distribution, including special awards'),
    t('common.landing.orgTeaser.point4', 'Invite your colleagues to manage challenges together'),
  ];

  return (
    <LandingSection muted>
      <div className="max-w-6xl mx-auto rounded-2xl border border-border bg-card/60 backdrop-blur-sm p-8 md:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium">
            <Building2 className="w-4 h-4" />
            {t('common.landing.orgTeaser.badge', 'For organizations')}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
            <span className="gradient-text">{t('common.landing.orgTeaser.title1', 'Have a problem worth solving?')}</span>
            <br />
            <span className="gradient-text-primary">{t('common.landing.orgTeaser.title2', 'Host a challenge.')}</span>
          </h2>
          <p className="text-lg text-muted-foreground mb-8 text-pretty">
            {t(
              'common.landing.orgTeaser.subtitle',
              'Put your challenge in front of innovators across the continent and manage it end to end, from brief to payout.'
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/organizers">
              <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground group">
                {t('common.landing.orgTeaser.cta', 'How hosting works')}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/signup?type=partner">
              <Button variant="outline" className="w-full sm:w-auto border-border hover:bg-accent/5">
                {t('common.landing.orgTeaser.signup', 'Create an organization account')}
              </Button>
            </Link>
          </div>
        </div>
        <ul className="space-y-4">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/60 p-4">
              <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Check className="w-3.5 h-3.5 text-accent" />
              </div>
              <span className="text-foreground">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </LandingSection>
  );
}
