import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Trophy, ShieldCheck, ChevronDown, type LucideIcon } from 'lucide-react';
import { Heading, Lede, MonoLabel, PillButton, Section, SiteCard, SitePage } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';

export interface LegalSection {
  /** Anchor id on the heading; the contents list links to it. */
  id: string;
  title: string;
  content: React.ReactNode;
}

interface LegalHighlight {
  icon: LucideIcon;
  title: string;
  text: string;
}

interface LegalLayoutProps {
  label: string;
  title: string;
  intro: string;
  /** Effective or last-updated line, wording unchanged. */
  dateLine: string;
  highlights?: LegalHighlight[];
  sections: LegalSection[];
  closing: {
    /** When set, the closing block is a numbered section and appears in the contents list. */
    id?: string;
    title: string;
    body: React.ReactNode;
    actionLabel: string;
    note: string;
  };
}

export const legalBodyClass = 'max-w-[65ch] text-base leading-7 text-site-body text-pretty';

/** Shared shell for the legal pages: page head, sticky contents list, one prose column. */
export const LegalLayout = ({ label, title, intro, dateLine, highlights, sections, closing }: LegalLayoutProps) => {
  const { t } = useI18n();
  const contents = [...sections, ...(closing.id ? [{ id: closing.id, title: closing.title }] : [])];
  const contentsLabel = t('common.site.legal.onThisPage', 'On this page');

  const contentsList = (
    <ol className="space-y-0.5">
      {contents.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className="-mx-3 flex min-h-10 items-center rounded-field px-3 py-2 text-sm leading-5 text-site-body transition-colors duration-150 hover:bg-site-ink/[0.06] hover:text-site-ink"
          >
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <SitePage>
      <Section flush className="pt-12 md:pt-20">
        <MonoLabel as="p">{label}</MonoLabel>
        <Heading level={1} className="mt-4 max-w-[18ch] !text-[clamp(2.25rem,1.5rem+3vw,3.75rem)]">
          {title}
        </Heading>
        <Lede className="mt-5 max-w-[60ch]">{intro}</Lede>
        <MonoLabel as="p" className="mt-6 tabular-nums">
          {dateLine}
        </MonoLabel>
      </Section>

      <Section flush className="pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="border-t border-site-hairline pt-8 lg:grid lg:grid-cols-[232px_minmax(0,760px)] lg:gap-x-16 lg:pt-12 xl:gap-x-24">
          <nav aria-label={contentsLabel} className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <MonoLabel as="p" className="mb-3">
              {contentsLabel}
            </MonoLabel>
            {contentsList}
          </nav>

          <div className="min-w-0">
            <details className="group mb-8 rounded-field border border-site-hairline bg-site-card lg:hidden">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-field px-4 [&::-webkit-details-marker]:hidden">
                <MonoLabel>{contentsLabel}</MonoLabel>
                <ChevronDown
                  className="h-4 w-4 text-site-body transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <nav aria-label={contentsLabel} className="border-t border-site-hairline px-4 py-2">
                {contentsList}
              </nav>
            </details>

            {highlights && (
              <dl className="mb-2 divide-y divide-site-hairline border-b border-site-hairline lg:-mt-5">
                {highlights.map((item) => (
                  <div key={item.title} className="grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[220px_minmax(0,1fr)]">
                    <dt className="flex items-center gap-2.5 self-start font-medium text-site-ink">
                      <item.icon className="h-4 w-4 shrink-0 text-site-body" aria-hidden="true" />
                      {item.title}
                    </dt>
                    <dd className="text-[15px] leading-6 text-site-body text-pretty">{item.text}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="divide-y divide-site-hairline">
              {sections.map((section) => (
                <section key={section.id} aria-labelledby={section.id} className="py-10 first:pt-8 lg:first:pt-6">
                  <h2 id={section.id} className="site-h4 max-w-[65ch]">
                    {section.title}
                  </h2>
                  <div className="mt-4">{section.content}</div>
                </section>
              ))}
            </div>

            <SiteCard as="section" aria-labelledby={closing.id ?? 'legal-contact'} className="mt-4">
              <h2 id={closing.id ?? 'legal-contact'} className="site-h4">
                {closing.title}
              </h2>
              <p className={`mt-3 ${legalBodyClass}`}>{closing.body}</p>
              <PillButton asChild variant="outline" className="mt-6">
                <Link to="/help">{closing.actionLabel}</Link>
              </PillButton>
              <p className="mt-6 border-t border-site-hairline pt-4 text-sm leading-6 text-site-body text-pretty tabular-nums">
                {closing.note}
              </p>
            </SiteCard>
          </div>
        </div>
      </Section>
    </SitePage>
  );
};

const effectiveDate = 'April 5, 2026';

const termsSections = [
  {
    id: 'who-can-use',
    title: '1. Who Can Use GenLink',
    body: 'GenLink is built for participants and partners in the innovation ecosystem. By creating an account, you confirm that your information is accurate and that you can lawfully use this service under your local laws.',
  },
  {
    id: 'account-security',
    title: '2. Your Account & Security',
    body: 'You are responsible for keeping your account credentials safe and for activity performed through your account. If you suspect unauthorized access, please update your credentials immediately and contact support through the Help Center.',
  },
  {
    id: 'acceptable-use',
    title: '3. Acceptable Use',
    body: 'Do not use GenLink to harass users, impersonate others, distribute harmful code, or manipulate competitions and community processes. Attempts to abuse invitations, notifications, challenges, or support systems may lead to account restrictions.',
  },
  {
    id: 'challenges-teams-submissions',
    title: '4. Challenges, Teams & Submissions',
    body: 'Challenge participation, team formation, and submissions must follow challenge-specific rules. Organizers may set eligibility, deadlines, judging criteria, and award terms. GenLink can enforce platform rules and moderator decisions to protect fair participation.',
  },
  {
    id: 'user-content-license',
    title: '5. User Content & Platform License',
    body: 'You retain ownership of content you upload, including profile details, project content, and team materials. You grant GenLink a limited license to host, process, display, and moderate that content so the platform can operate and improve your experience.',
  },
  {
    id: 'suspension-termination',
    title: '6. Suspension & Termination',
    body: 'We may suspend or terminate access if there is policy abuse, security risk, fraud, legal non-compliance, or harm to the community. Where practical, we will provide notice and an opportunity to address issues before permanent action.',
  },
  {
    id: 'service-availability',
    title: '7. Service Availability',
    body: 'We work to keep GenLink available and reliable, but we cannot guarantee uninterrupted service. Features may evolve over time, and we may update, pause, or retire functions to maintain quality and security.',
  },
  {
    id: 'liability-legal-scope',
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
    <LegalLayout
      label="Terms of Service"
      title="Clear Rules For Building Together"
      intro="These terms define how GenLink should be used across challenges, community participation, project sharing, support channels, and team collaboration."
      dateLine={`Effective date: ${effectiveDate}`}
      highlights={highlights}
      sections={termsSections.map((section) => ({
        id: section.id,
        title: section.title,
        content: <p className={legalBodyClass}>{section.body}</p>,
      }))}
      closing={{
        title: 'Questions About These Terms?',
        body: 'If you need clarification, visit our Help Center and open a support request. We will guide you through policy questions and account-specific concerns.',
        actionLabel: 'Go To Help Center',
        note: 'Policy summaries are provided for clarity and may be updated as features evolve.',
      }}
    />
  );
};

export default TermsOfService;
