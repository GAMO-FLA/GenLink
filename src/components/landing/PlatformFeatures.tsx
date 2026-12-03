import { Code, Users, MessageSquare, FolderKanban, Globe2, Wallet } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from './SectionHeading';
import type { SectionTone } from './SectionHeading';

/** Tour of what innovators can do on the platform. Every item maps to a feature that exists today. */
export function PlatformFeatures({ tone }: { tone?: SectionTone }) {
  const { t } = useI18n();

  const features = [
    {
      icon: Code,
      title: t('common.landing.features.challengesTitle', 'Innovation challenges'),
      description: t(
        'common.landing.features.challengesDesc',
        'Hackathons and open challenges set by organizations, with clear briefs, timelines, judging criteria and prizes.'
      ),
    },
    {
      icon: Users,
      title: t('common.landing.features.teamsTitle', 'Teams'),
      description: t(
        'common.landing.features.teamsDesc',
        'Create a team, invite members, and find teammates who have the skills you need.'
      ),
    },
    {
      icon: MessageSquare,
      title: t('common.landing.features.chatTitle', 'Team chat'),
      description: t(
        'common.landing.features.chatDesc',
        'Every team gets its own space to talk and coordinate, right next to the challenge.'
      ),
    },
    {
      icon: FolderKanban,
      title: t('common.landing.features.projectsTitle', 'Project showcase'),
      description: t(
        'common.landing.features.projectsDesc',
        'Each submission gets a shareable project page with your demo, code and team. Build a portfolio as you go.'
      ),
    },
    {
      icon: Globe2,
      title: t('common.landing.features.communityTitle', 'Community'),
      description: t(
        'common.landing.features.communityDesc',
        'Discover people, teams and events across the ecosystem and connect with other builders.'
      ),
    },
    {
      icon: Wallet,
      title: t('common.landing.features.walletTitle', 'Wallet and payouts'),
      description: t(
        'common.landing.features.walletDesc',
        'Prize money is credited to your GenLink wallet when results are released, ready to withdraw.'
      ),
    },
  ];

  return (
    <LandingSection tone={tone}>
      <SectionHeading
        titleLine1={t('common.landing.features.title1', 'Everything to compete,')}
        titleLine2={t('common.landing.features.title2', 'collaborate and grow')}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {features.map((f) => (
          <div
            key={f.title}
            className="rounded-xl border border-border dark:border-foreground/15 bg-card shadow-sm backdrop-blur-sm p-6 hover:border-accent/30 hover:shadow-lg transition-all duration-200"
          >
            <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center mb-5">
              <f.icon className="w-5 h-5 text-accent dark:text-accent-400" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
          </div>
        ))}
      </div>
    </LandingSection>
  );
}
