import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Lightbulb, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from './SectionHeading';
import type { SectionTone } from './SectionHeading';

/** Two cards: one for innovators (participants), one for organizations (partners). */
export function AudienceSplit({ tone }: { tone?: SectionTone }) {
  const { t } = useI18n();

  const audiences = [
    {
      icon: Lightbulb,
      title: t('common.landing.audience.innovatorsTitle', 'For innovators'),
      description: t(
        'common.landing.audience.innovatorsDesc',
        'Developers, designers, students and founders who want to solve real problems and get recognized for it.'
      ),
      points: [
        t('common.landing.audience.innovators1', 'Join challenges solo or with a team'),
        t('common.landing.audience.innovators2', 'Build a public portfolio of your projects'),
        t('common.landing.audience.innovators3', 'Win prizes paid straight to your GenLink wallet'),
      ],
      cta: t('common.landing.audience.innovatorsCta', 'Join as an innovator'),
      to: '/signup',
      primary: true,
    },
    {
      icon: Building2,
      title: t('common.landing.audience.orgsTitle', 'For organizations'),
      description: t(
        'common.landing.audience.orgsDesc',
        'Companies, governments, NGOs and universities looking for fresh solutions and emerging talent.'
      ),
      points: [
        t('common.landing.audience.orgs1', 'Launch public or invite-only challenges'),
        t('common.landing.audience.orgs2', 'Review submissions and score them with your judges'),
        t('common.landing.audience.orgs3', 'Announce winners and pay prizes in one place'),
      ],
      cta: t('common.landing.audience.orgsCta', 'Learn about hosting'),
      to: '/organizers',
      primary: false,
    },
  ];

  return (
    <LandingSection tone={tone}>
      <SectionHeading
        titleLine1={t('common.landing.audience.title1', 'One platform,')}
        titleLine2={t('common.landing.audience.title2', 'two sides of innovation')}
        subtitle={t(
          'common.landing.audience.subtitle',
          'Builders meet organizations with problems worth solving.'
        )}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {audiences.map((a) => (
          <div
            key={a.to}
            className="flex flex-col rounded-xl border border-border dark:border-foreground/15 bg-card shadow-sm backdrop-blur-sm p-8 hover:border-accent/30 hover:shadow-lg transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-6">
              <a.icon className="w-6 h-6 text-accent dark:text-accent-400" />
            </div>
            <h3 className="text-2xl font-semibold text-foreground mb-3">{a.title}</h3>
            <p className="text-muted-foreground mb-6 text-pretty">{a.description}</p>
            <ul className="space-y-3 mb-8">
              {a.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-foreground">
                  <Check className="w-4 h-4 text-accent dark:text-accent-400 mt-0.5 flex-shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
            <Link to={a.to} className="mt-auto">
              <Button
                variant={a.primary ? 'default' : 'outline'}
                className={`w-full group ${a.primary ? 'bg-primary hover:bg-primary/90 text-primary-foreground' : 'border-border hover:bg-accent/5'}`}
              >
                {a.cta}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </LandingSection>
  );
}
