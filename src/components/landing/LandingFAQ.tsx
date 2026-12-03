import { Link } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useI18n } from '@/contexts/I18nContext';
import { LandingSection, SectionHeading } from './SectionHeading';
import type { SectionTone } from './SectionHeading';

export interface FAQItem {
  question: string;
  answer: string;
}

/** Accordion FAQ list with a link to the Help Center. Reused on the home page and /organizers. */
export function FAQList({ items }: { items: FAQItem[] }) {
  const { t } = useI18n();
  return (
    <div className="max-w-3xl mx-auto">
      <Accordion type="single" collapsible className="rounded-xl border border-border dark:border-foreground/15 bg-card shadow-sm backdrop-blur-sm px-6">
        {items.map((item, i) => (
          <AccordionItem key={item.question} value={`faq-${i}`} className={i === items.length - 1 ? 'border-b-0' : ''}>
            <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground leading-relaxed">{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="text-center text-sm text-muted-foreground mt-6">
        {t('common.landing.faq.moreQuestions', 'Still have questions?')}{' '}
        <Link to="/help" className="text-accent dark:text-accent-400 hover:underline font-medium">
          {t('common.landing.faq.visitHelp', 'Visit the Help Center')}
        </Link>
      </p>
    </div>
  );
}

/** General FAQ for the home page, written for innovators first. */
export function LandingFAQ({ tone }: { tone?: SectionTone }) {
  const { t } = useI18n();

  const items: FAQItem[] = [
    {
      question: t('common.landing.faq.q1', 'What is GenLink?'),
      answer: t(
        'common.landing.faq.a1',
        'GenLink is a platform for innovation challenges and hackathons. Organizations post real problems, and innovators compete individually or in teams to solve them for prizes and recognition.'
      ),
    },
    {
      question: t('common.landing.faq.q2', 'Does it cost anything to take part?'),
      answer: t(
        'common.landing.faq.a2',
        'No. Creating an innovator account and joining public challenges is free.'
      ),
    },
    {
      question: t('common.landing.faq.q3', 'Can I take part without a team?'),
      answer: t(
        'common.landing.faq.a3',
        'Yes. You can compete on your own, or form a team when the challenge allows it. Each challenge shows whether teams are allowed and the maximum team size.'
      ),
    },
    {
      question: t('common.landing.faq.q4', 'How are winners chosen?'),
      answer: t(
        'common.landing.faq.a4',
        "Each challenge publishes its evaluation criteria. The organizer's judges score submissions, and results are announced on the challenge page once scores are released."
      ),
    },
    {
      question: t('common.landing.faq.q5', 'How do I receive prize money?'),
      answer: t(
        'common.landing.faq.a5',
        'When results are released, prizes are credited to the winner\'s GenLink wallet (or the team wallet for team winners), where they can request a withdrawal.'
      ),
    },
    {
      question: t('common.landing.faq.q6', 'I represent an organization. How do I host a challenge?'),
      answer: t(
        'common.landing.faq.a6',
        'Create an organization account. Once it is approved, you can create and publish challenges from your partner dashboard. See the For Organizers page for details.'
      ),
    },
  ];

  return (
    <LandingSection tone={tone}>
      <SectionHeading
        titleLine1={t('common.landing.faq.title1', 'Frequently asked')}
        titleLine2={t('common.landing.faq.title2', 'questions')}
      />
      <FAQList items={items} />
    </LandingSection>
  );
}
