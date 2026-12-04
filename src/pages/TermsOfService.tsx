import React from 'react';
import { Users, Trophy, ShieldCheck } from 'lucide-react';
import { LegalLayout, legalBodyClass } from '@/components/legal/LegalLayout';

const effectiveDate = 'April 5, 2026';

const termsSections = [
  {
    id: 'who-can-use',
    title: '1. Who can use GenLink',
    body: 'GenLink is built for participants and partners in the innovation ecosystem. By creating an account, you confirm that your information is accurate and that you can lawfully use this service under your local laws.',
  },
  {
    id: 'account-security',
    title: '2. Your account and security',
    body: 'You are responsible for keeping your account credentials safe and for activity performed through your account. If you suspect unauthorized access, please update your credentials immediately and contact support through the Help Center.',
  },
  {
    id: 'acceptable-use',
    title: '3. Acceptable use',
    body: 'Do not use GenLink to harass users, impersonate others, distribute harmful code, or manipulate competitions and community processes. Attempts to abuse invitations, notifications, challenges, or support systems may lead to account restrictions.',
  },
  {
    id: 'challenges-teams-submissions',
    title: '4. Challenges, teams and submissions',
    body: 'Challenge participation, team formation, and submissions must follow challenge-specific rules. Organizers may set eligibility, deadlines, judging criteria, and award terms. GenLink can enforce platform rules and moderator decisions to protect fair participation.',
  },
  {
    id: 'user-content-license',
    title: '5. User content and platform license',
    body: 'You retain ownership of content you upload, including profile details, project content, and team materials. You grant GenLink a limited license to host, process, display, and moderate that content so the platform can operate and improve your experience.',
  },
  {
    id: 'suspension-termination',
    title: '6. Suspension and termination',
    body: 'We may suspend or terminate access if there is policy abuse, security risk, fraud, legal non-compliance, or harm to the community. Where practical, we will provide notice and an opportunity to address issues before permanent action.',
  },
  {
    id: 'service-availability',
    title: '7. Service availability',
    body: 'We work to keep GenLink available and reliable, but we cannot guarantee uninterrupted service. Features may evolve over time, and we may update, pause, or retire functions to maintain quality and security.',
  },
  {
    id: 'liability-legal-scope',
    title: '8. Liability and legal scope',
    body: 'GenLink is provided as-is to the extent permitted by applicable law. We are not responsible for indirect damages, third-party services, or outcomes of external opportunities posted by users or partners. These terms are intended to support safe and fair platform use.',
  },
];

const highlights = [
  {
    icon: Users,
    title: 'Respect the community',
    text: 'Collaborate professionally across teams, partners, and event spaces.',
  },
  {
    icon: Trophy,
    title: 'Compete fairly',
    text: 'Challenge integrity matters. No spam, fraud, or unfair manipulation.',
  },
  {
    icon: ShieldCheck,
    title: 'Protect your account',
    text: 'Keep access secure and report suspicious behavior quickly.',
  },
];

const TermsOfService = () => {
  return (
    <LegalLayout
      label="Terms of Service"
      title="Clear rules for building together"
      intro="These terms define how GenLink should be used across challenges, community participation, project sharing, support channels, and team collaboration."
      dateLine={`Effective date: ${effectiveDate}`}
      highlights={highlights}
      sections={termsSections.map((section) => ({
        id: section.id,
        title: section.title,
        content: <p className={legalBodyClass}>{section.body}</p>,
      }))}
      closing={{
        title: 'Questions about these terms?',
        body: 'If you need clarification, visit our Help Center and open a support request. We will guide you through policy questions and account-specific concerns.',
        actionLabel: 'Go to the Help Center',
        note: 'Policy summaries are provided for clarity and may be updated as features evolve.',
      }}
    />
  );
};

export default TermsOfService;
