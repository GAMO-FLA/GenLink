import type { LucideIcon } from 'lucide-react';
import { UserPlus, Users, Code, Trophy } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from './SectionHeading';
import type { SectionTone } from './SectionHeading';

export interface Step {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Numbered step cards. Reused by the home page (innovators) and /organizers (organizations). */
export function StepsGrid({ steps }: { steps: Step[] }) {
  return (
    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="relative rounded-xl border border-border dark:border-foreground/15 bg-card shadow-sm backdrop-blur-sm p-6 hover:border-accent/30 transition-colors duration-200"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center">
              <step.icon className="w-5 h-5 text-accent dark:text-accent-400" />
            </div>
            <span className="text-3xl font-bold text-muted-foreground/20 dark:text-muted-foreground/45 tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
          <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

/** How taking part works, for innovators. */
export function HowItWorks({ tone }: { tone?: SectionTone }) {
  const { t } = useI18n();

  const steps: Step[] = [
    {
      icon: UserPlus,
      title: t('common.landing.how.step1Title', 'Create your profile'),
      description: t(
        'common.landing.how.step1Desc',
        'Sign up for free and add your skills, experience and links. Your profile doubles as your portfolio.'
      ),
    },
    {
      icon: Users,
      title: t('common.landing.how.step2Title', 'Join a challenge'),
      description: t(
        'common.landing.how.step2Desc',
        'Pick a challenge that excites you. Go solo, or create a team and invite people from the community.'
      ),
    },
    {
      icon: Code,
      title: t('common.landing.how.step3Title', 'Build and submit'),
      description: t(
        'common.landing.how.step3Desc',
        'Work on your solution with your team and submit your project, demo and code before the deadline.'
      ),
    },
    {
      icon: Trophy,
      title: t('common.landing.how.step4Title', 'Get judged and rewarded'),
      description: t(
        'common.landing.how.step4Desc',
        "Judges score every submission. Winners are announced on the challenge page and prizes land in their wallet."
      ),
    },
  ];

  return (
    <LandingSection id="how-it-works" tone={tone}>
      <SectionHeading
        titleLine1={t('common.landing.how.title1', 'From idea to prize')}
        titleLine2={t('common.landing.how.title2', 'in four steps')}
        subtitle={t(
          'common.landing.how.subtitle',
          'Everything you need, from forming a team to getting paid.'
        )}
      />
      <StepsGrid steps={steps} />
    </LandingSection>
  );
}
