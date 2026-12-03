import { Link } from 'react-router-dom';
import {
  ArrowRight, Building2, Target, UserSearch, Code2, HeartHandshake, GraduationCap,
  ClipboardCheck, PenSquare, Rocket, Trophy, Workflow, LayoutGrid,
  FileText, Lock, Users, Inbox, Scale, Coins, BarChart3, UserCog,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from '@/components/landing/SectionHeading';
import { StepsGrid, type Step } from '@/components/landing/HowItWorks';
import { FAQList, type FAQItem } from '@/components/landing/LandingFAQ';

const SIGNUP_PARTNER = '/signup?type=partner';

const Organizers = () => {
  const { t } = useI18n();

  const goals = [
    {
      icon: Target,
      title: t('common.organizers.goals.solveTitle', 'Solve a real problem'),
      description: t('common.organizers.goals.solveDesc', 'Get many working ideas and prototypes for a business, policy or community challenge.'),
    },
    {
      icon: UserSearch,
      title: t('common.organizers.goals.talentTitle', 'Discover talent'),
      description: t('common.organizers.goals.talentDesc', 'See how people actually build and collaborate before you hire or partner with them.'),
    },
    {
      icon: Code2,
      title: t('common.organizers.goals.devsTitle', 'Engage developers'),
      description: t('common.organizers.goals.devsDesc', 'Get builders using your product, API or data in real projects.'),
    },
    {
      icon: HeartHandshake,
      title: t('common.organizers.goals.impactTitle', 'Drive social impact'),
      description: t('common.organizers.goals.impactDesc', 'Rally innovators around health, climate, education and other public-good goals.'),
    },
    {
      icon: GraduationCap,
      title: t('common.organizers.goals.skillsTitle', 'Build skills'),
      description: t('common.organizers.goals.skillsDesc', 'Run hands-on challenges for students, bootcamps or your own community.'),
    },
  ];

  const steps: Step[] = [
    {
      icon: ClipboardCheck,
      title: t('common.organizers.steps.s1Title', 'Create your organization account'),
      description: t('common.organizers.steps.s1Desc', 'Sign up as an organization. Our team reviews and approves new organizations before they can publish.'),
    },
    {
      icon: PenSquare,
      title: t('common.organizers.steps.s2Title', 'Design your challenge'),
      description: t('common.organizers.steps.s2Desc', 'Write the brief and set the timeline, evaluation criteria, judges, prizes and team rules.'),
    },
    {
      icon: Rocket,
      title: t('common.organizers.steps.s3Title', 'Launch and manage'),
      description: t('common.organizers.steps.s3Desc', 'Publish it openly or invite specific people, then follow registrations and submissions as they come in.'),
    },
    {
      icon: Trophy,
      title: t('common.organizers.steps.s4Title', 'Judge and reward'),
      description: t('common.organizers.steps.s4Desc', "Score submissions, release the results, and prizes are credited to the winners' GenLink wallets."),
    },
  ];

  const features = [
    { icon: FileText, title: t('common.organizers.features.builderTitle', 'Challenge builder'), description: t('common.organizers.features.builderDesc', 'Brief, requirements, timeline, resources, FAQ and terms, with a preview before you publish.') },
    { icon: Lock, title: t('common.organizers.features.visibilityTitle', 'Visibility control'), description: t('common.organizers.features.visibilityDesc', 'Public, unlisted (link only) or private with invitations by email.') },
    { icon: Users, title: t('common.organizers.features.teamsTitle', 'Solo or team entries'), description: t('common.organizers.features.teamsDesc', 'Allow teams and set a maximum team size, or keep it individual.') },
    { icon: Inbox, title: t('common.organizers.features.submissionsTitle', 'Submissions inbox'), description: t('common.organizers.features.submissionsDesc', 'Every project, demo and link in one place, ready for review.') },
    { icon: Scale, title: t('common.organizers.features.judgingTitle', 'Scoring and results'), description: t('common.organizers.features.judgingDesc', 'Score against your criteria and release results when you are ready.') },
    { icon: Coins, title: t('common.organizers.features.prizesTitle', 'Prizes and payouts'), description: t('common.organizers.features.prizesDesc', 'First, second and third place plus special awards, in the currency of your choice.') },
    { icon: BarChart3, title: t('common.organizers.features.analyticsTitle', 'Analytics'), description: t('common.organizers.features.analyticsDesc', 'Track participation and submissions across your challenges.') },
    { icon: UserCog, title: t('common.organizers.features.staffTitle', 'Your whole team'), description: t('common.organizers.features.staffDesc', 'Invite colleagues to your organization to manage challenges together.') },
  ];

  const faqs: FAQItem[] = [
    {
      question: t('common.organizers.faq.q1', 'Who can host a challenge on GenLink?'),
      answer: t('common.organizers.faq.a1', 'Companies, startups, public institutions, NGOs, universities and innovation hubs. Create an organization account and we will review it before your first challenge goes live.'),
    },
    {
      question: t('common.organizers.faq.q2', 'Can I run a private challenge?'),
      answer: t('common.organizers.faq.a2', 'Yes. Challenges can be public, unlisted (only people with the link can see them) or private, where only the people you invite can view and join.'),
    },
    {
      question: t('common.organizers.faq.q3', 'Who judges the submissions?'),
      answer: t('common.organizers.faq.a3', 'You do. You define the evaluation criteria, list your judges on the challenge page, and score submissions from your dashboard.'),
    },
    {
      question: t('common.organizers.faq.q4', 'How are prizes paid out?'),
      answer: t('common.organizers.faq.a4', "You set the prize amounts and currency when creating the challenge. When you release the results, prizes are credited to the winners' GenLink wallets, or to the team wallet for team winners."),
    },
    {
      question: t('common.organizers.faq.q5', 'Can several people from my organization manage a challenge?'),
      answer: t('common.organizers.faq.a5', 'Yes. Add colleagues to your organization from the partner dashboard settings and work on challenges together.'),
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative pt-36 md:pt-44 pb-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-tech-grid opacity-[0.02]" />
          <div className="absolute top-1/3 left-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium">
              <Building2 className="w-4 h-4" />
              {t('common.organizers.hero.badge', 'For organizations')}
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight text-balance">
              <span className="gradient-text">{t('common.organizers.hero.title1', 'Turn your toughest problems')}</span>
              <br />
              <span className="gradient-text-primary">{t('common.organizers.hero.title2', 'into real solutions')}</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed text-pretty">
              {t('common.organizers.hero.subtitle', 'Host innovation challenges and hackathons on GenLink. Reach builders across Africa and manage everything from the brief to the payout in one place.')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={SIGNUP_PARTNER}>
                <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 group">
                  {t('common.organizers.hero.cta', 'Host a challenge')}
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <a href="#process">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-border hover:bg-accent/5 font-medium px-8">
                  {t('common.organizers.hero.secondary', 'See how it works')}
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Goals */}
      <LandingSection muted>
        <SectionHeading
          badge={t('common.organizers.goals.badge', 'Why host')}
          icon={Target}
          titleLine1={t('common.organizers.goals.title1', 'What do you want')}
          titleLine2={t('common.organizers.goals.title2', 'to achieve?')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 max-w-6xl mx-auto">
          {goals.map((g) => (
            <div key={g.title} className="rounded-xl border border-border bg-card/60 p-6 hover:border-accent/30 transition-colors duration-200">
              <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <g.icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{g.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{g.description}</p>
            </div>
          ))}
        </div>
      </LandingSection>

      {/* Process */}
      <LandingSection id="process">
        <SectionHeading
          badge={t('common.organizers.steps.badge', 'How it works')}
          icon={Workflow}
          titleLine1={t('common.organizers.steps.title1', 'From brief to winners')}
          titleLine2={t('common.organizers.steps.title2', 'in four steps')}
        />
        <StepsGrid steps={steps} />
      </LandingSection>

      {/* What's included */}
      <LandingSection muted>
        <SectionHeading
          badge={t('common.organizers.features.badge', "What's included")}
          icon={LayoutGrid}
          titleLine1={t('common.organizers.features.title1', 'Everything you need')}
          titleLine2={t('common.organizers.features.title2', 'to run a great challenge')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl border border-border bg-card/60 p-6">
              <f.icon className="w-5 h-5 text-accent mb-4" />
              <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </LandingSection>

      {/* FAQ */}
      <LandingSection>
        <SectionHeading
          badge={t('common.organizers.faq.badge', 'FAQ')}
          titleLine1={t('common.organizers.faq.title1', 'Questions from')}
          titleLine2={t('common.organizers.faq.title2', 'organizations')}
        />
        <FAQList items={faqs} />
      </LandingSection>

      {/* Closing CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-balance">
            <span className="gradient-text">{t('common.organizers.cta.title1', 'Ready to launch')}</span>{' '}
            <span className="gradient-text-primary">{t('common.organizers.cta.title2', 'your first challenge?')}</span>
          </h2>
          <p className="text-lg text-muted-foreground mb-10 text-pretty">
            {t('common.organizers.cta.subtitle', 'Create your organization account and start drafting today.')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={SIGNUP_PARTNER}>
              <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 group">
                {t('common.organizers.cta.button', 'Create an organization account')}
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/help">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-border hover:bg-accent/5 font-medium px-8">
                {t('common.organizers.cta.help', 'Ask us a question')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Organizers;
