import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck, Users, Trophy, FileText, AlertTriangle } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

const effectiveDate = 'April 5, 2026';

const termsSections = [
  {
    title: '1. Who Can Use GenLink',
    body: 'GenLink is built for participants and partners in the innovation ecosystem. By creating an account, you confirm that your information is accurate and that you can lawfully use this service under your local laws.',
  },
  {
    title: '2. Your Account & Security',
    body: 'You are responsible for keeping your account credentials safe and for activity performed through your account. If you suspect unauthorized access, please update your credentials immediately and contact support through the Help Center.',
  },
  {
    title: '3. Acceptable Use',
    body: 'Do not use GenLink to harass users, impersonate others, distribute harmful code, or manipulate competitions and community processes. Attempts to abuse invitations, notifications, challenges, or support systems may lead to account restrictions.',
  },
  {
    title: '4. Challenges, Teams & Submissions',
    body: 'Challenge participation, team formation, and submissions must follow challenge-specific rules. Organizers may set eligibility, deadlines, judging criteria, and award terms. GenLink can enforce platform rules and moderator decisions to protect fair participation.',
  },
  {
    title: '5. User Content & Platform License',
    body: 'You retain ownership of content you upload, including profile details, project content, and team materials. You grant GenLink a limited license to host, process, display, and moderate that content so the platform can operate and improve your experience.',
  },
  {
    title: '6. Suspension & Termination',
    body: 'We may suspend or terminate access if there is policy abuse, security risk, fraud, legal non-compliance, or harm to the community. Where practical, we will provide notice and an opportunity to address issues before permanent action.',
  },
  {
    title: '7. Service Availability',
    body: 'We work to keep GenLink available and reliable, but we cannot guarantee uninterrupted service. Features may evolve over time, and we may update, pause, or retire functions to maintain quality and security.',
  },
  {
    title: '8. Liability & Legal Scope',
    body: 'GenLink is provided as-is to the extent permitted by applicable law. We are not responsible for indirect damages, third-party services, or outcomes of external opportunities posted by users or partners. These terms are intended to support safe and fair platform use.',
  },
];

const highlights = [
  {
    icon: Users,
    title: 'Respect The Community',
    text: 'Collaborate professionally across teams, partners, and event spaces.',
  },
  {
    icon: Trophy,
    title: 'Compete Fairly',
    text: 'Challenge integrity matters. No spam, fraud, or unfair manipulation.',
  },
  {
    icon: ShieldCheck,
    title: 'Protect Your Account',
    text: 'Keep access secure and report suspicious behavior quickly.',
  },
];

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="relative pt-24 pb-14 overflow-hidden border-b border-border/50 bg-section-muted">
          <div className="absolute inset-0">
            <div className="absolute -top-16 left-1/4 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-accent/10 blur-3xl" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 py-2 text-sm text-muted-foreground mb-5 backdrop-blur-sm">
                <Scale className="h-4 w-4 text-primary" />
                Terms of Service
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                Clear Rules For Building Together
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">
                These terms define how GenLink should be used across challenges, community participation,
                project sharing, support channels, and team collaboration.
              </p>
              <p className="text-sm text-muted-foreground mt-4">
                Effective date: {effectiveDate}
              </p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border/60 dark:border-foreground/15 bg-card p-5 shadow-sm"
              >
                <item.icon className="h-5 w-5 text-accent dark:text-accent-400 mb-3" />
                <h2 className="font-semibold mb-2">{item.title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-14">
          <div className="max-w-4xl space-y-4">
            {termsSections.map((section) => (
              <article
                key={section.title}
                className="rounded-2xl border border-border dark:border-foreground/15 bg-card shadow-sm p-6 md:p-7"
              >
                <h2 className="text-lg md:text-xl font-semibold mb-3">{section.title}</h2>
                <p className="text-muted-foreground leading-relaxed">{section.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-section-muted border-t border-border">
          <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl rounded-2xl border border-border dark:border-foreground/15 bg-card shadow-sm p-6 md:p-7">
            <div className="flex items-start gap-3 mb-3">
              <FileText className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h2 className="font-semibold text-lg">Questions About These Terms?</h2>
                <p className="text-muted-foreground mt-2 leading-relaxed">
                  If you need clarification, visit our Help Center and open a support request. We will guide you through policy questions and account-specific concerns.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-5">
              <Link
                to="/help"
                className="inline-flex items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Go To Help Center
              </Link>
              <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <AlertTriangle className="h-4 w-4" />
                Policy summaries are provided for clarity and may be updated as features evolve.
              </div>
            </div>
          </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default TermsOfService;