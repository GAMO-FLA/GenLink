import React from 'react';
import { Database, Bell, Lock } from 'lucide-react';
import { LegalLayout, legalBodyClass } from '@/components/legal/LegalLayout';

const effectiveDate = 'April 5, 2026';

const privacySections = [
  {
    id: 'information-we-collect',
    title: '1. Information we collect',
    body: 'We collect information needed to run GenLink effectively: account details (such as name and email), profile and role details, challenge and team activity, support conversations, and technical usage data for performance and reliability.',
  },
  {
    id: 'how-we-use-information',
    title: '2. How we use your information',
    body: 'We use data to authenticate users, manage profiles, support challenge participation, enable teams and community features, deliver notifications, process support requests, and improve platform quality and safety.',
  },
  {
    id: 'visibility-community-data',
    title: '3. Visibility and community data',
    body: 'Certain profile and collaboration details may be visible to other users depending on your settings and feature context, such as teams, project showcases, and public community spaces. You can update visibility settings in your account where available.',
  },
  {
    id: 'notifications-communications',
    title: '4. Notifications and communications',
    body: 'GenLink may send service-related communications, challenge updates, team activity alerts, and support responses. You can manage notification preferences for eligible channels within the platform.',
  },
  {
    id: 'data-sharing',
    title: '5. Data sharing',
    body: 'We do not sell your personal data. Information may be shared with trusted service providers that support core platform operations, with challenge or program operators when needed for participation workflows, and when legally required.',
  },
  {
    id: 'security-storage',
    title: '6. Security and storage',
    body: 'We apply technical and organizational safeguards designed to protect user information. No system is perfectly secure, but we continuously improve controls to reduce risk and respond quickly to suspicious activity.',
  },
  {
    id: 'retention-deletion',
    title: '7. Retention and deletion',
    body: 'Data is retained for as long as needed to provide services, resolve disputes, maintain integrity of community and challenge records, and meet legal obligations. Deletion requests are evaluated based on account state and required records.',
  },
  {
    id: 'your-choices',
    title: '8. Your choices',
    body: 'You may request access or correction of account information and can adjust selected settings directly in-app. For privacy-related requests, contact support through the Help Center so the team can verify and process your request safely.',
  },
];

const privacyCards = [
  {
    icon: Database,
    title: 'Data with purpose',
    text: 'We process only what is needed to deliver platform features and operations.',
  },
  {
    icon: Bell,
    title: 'Controlled notifications',
    text: 'You can manage communication preferences where options are available.',
  },
  {
    icon: Lock,
    title: 'Security first',
    text: 'Protection controls are applied across account and application workflows.',
  },
];

const PrivacyPolicy = () => {
  return (
    <LegalLayout
      label="Privacy Policy"
      title="How GenLink Handles Your Data"
      intro="This policy explains what information we process, why we process it, and the controls available to you while using GenLink."
      dateLine={`Effective date: ${effectiveDate}`}
      highlights={privacyCards}
      sections={privacySections.map((section) => ({
        id: section.id,
        title: section.title,
        content: <p className={legalBodyClass}>{section.body}</p>,
      }))}
      closing={{
        title: 'Need a privacy request?',
        body: 'Use the Help Center to submit access, correction, or deletion-related requests. We may ask for account verification before acting on sensitive changes.',
        actionLabel: 'Contact support',
        note: 'We may update this policy as platform features and legal obligations evolve.',
      }}
    />
  );
};

export default PrivacyPolicy;
