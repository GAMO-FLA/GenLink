import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Database, Bell, Lock, Eye, Clock3 } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

const effectiveDate = 'April 5, 2026';

const privacySections = [
  {
    title: '1. Information We Collect',
    body: 'We collect information needed to run GenLink effectively: account details (such as name and email), profile and role details, challenge and team activity, support conversations, and technical usage data for performance and reliability.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'We use data to authenticate users, manage profiles, support challenge participation, enable teams and community features, deliver notifications, process support requests, and improve platform quality and safety.',
  },
  {
    title: '3. Visibility & Community Data',
    body: 'Certain profile and collaboration details may be visible to other users depending on your settings and feature context, such as teams, project showcases, and public community spaces. You can update visibility settings in your account where available.',
  },
  {
    title: '4. Notifications & Communications',
    body: 'GenLink may send service-related communications, challenge updates, team activity alerts, and support responses. You can manage notification preferences for eligible channels within the platform.',
  },
  {
    title: '5. Data Sharing',
    body: 'We do not sell your personal data. Information may be shared with trusted service providers that support core platform operations, with challenge or program operators when needed for participation workflows, and when legally required.',
  },
  {
    title: '6. Security & Storage',
    body: 'We apply technical and organizational safeguards designed to protect user information. No system is perfectly secure, but we continuously improve controls to reduce risk and respond quickly to suspicious activity.',
  },
  {
    title: '7. Retention & Deletion',
    body: 'Data is retained for as long as needed to provide services, resolve disputes, maintain integrity of community and challenge records, and meet legal obligations. Deletion requests are evaluated based on account state and required records.',
  },
  {
    title: '8. Your Choices',
    body: 'You may request access or correction of account information and can adjust selected settings directly in-app. For privacy-related requests, contact support through the Help Center so the team can verify and process your request safely.',
  },
];

const privacyCards = [
  {
    icon: Database,
    title: 'Data With Purpose',
    text: 'We process only what is needed to deliver platform features and operations.',
  },
  {
    icon: Bell,
    title: 'Controlled Notifications',
    text: 'You can manage communication preferences where options are available.',
  },
  {
    icon: Lock,
    title: 'Security First',
    text: 'Protection controls are applied across account and application workflows.',
  },
];

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="relative pt-24 pb-14 overflow-hidden border-b border-border/50 bg-section-muted">
          <div className="absolute inset-0">
            <div className="absolute -top-20 right-1/4 w-80 h-80 rounded-full bg-accent/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 py-2 text-sm text-muted-foreground mb-5 backdrop-blur-sm">
                <Shield className="h-4 w-4 text-accent dark:text-accent-400" />
                Privacy Policy
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                How GenLink Handles Your Data
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">
                This policy explains what information we process, why we process it,
                and the controls available to you while using GenLink.
              </p>
              <p className="text-sm text-muted-foreground mt-4">
                Effective date: {effectiveDate}
              </p>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {privacyCards.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border/60 dark:border-foreground/15 bg-card p-5 shadow-sm"
              >
                <item.icon className="h-5 w-5 text-primary mb-3" />
                <h2 className="font-semibold mb-2">{item.title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-14">
          <div className="max-w-4xl space-y-4">
            {privacySections.map((section) => (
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
              <Eye className="h-5 w-5 text-accent dark:text-accent-400 mt-0.5" />
              <div>
                <h2 className="font-semibold text-lg">Need A Privacy Request?</h2>
                <p className="text-muted-foreground mt-2 leading-relaxed">
                  Use the Help Center to submit access, correction, or deletion-related requests. We may ask for account verification before acting on sensitive changes.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-5">
              <Link
                to="/help"
                className="inline-flex items-center rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors"
              >
                Contact Support
              </Link>
              <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3 className="h-4 w-4" />
                We may update this policy as platform features and legal obligations evolve.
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

export default PrivacyPolicy;