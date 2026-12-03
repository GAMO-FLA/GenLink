import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, type LucideIcon } from 'lucide-react';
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

  // Presentational only: which section is being read, for the contents list marker.
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const idsKey = contents.map((item) => item.id).join('|');
  React.useEffect(() => {
    const ids = idsKey.split('|');
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        // 120px: just under the fixed header plus the headings' scroll margin.
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActiveId(atEnd ? ids[ids.length - 1] : current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [idsKey]);

  const renderContents = (marked: boolean) => (
    <ol className={marked ? 'border-l border-site-hairline' : 'space-y-0.5'}>
      {contents.map((item) => {
        const active = marked && item.id === activeId;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active ? 'location' : undefined}
              className={
                marked
                  ? `-ml-px flex min-h-10 items-center border-l py-2 pl-4 pr-2 text-sm leading-5 transition-colors duration-150 hover:text-site-ink ${
                      active ? 'border-site-ink font-medium text-site-ink' : 'border-transparent text-site-body'
                    }`
                  : '-mx-3 flex min-h-10 items-center rounded-field px-3 py-2 text-sm leading-5 text-site-body transition-colors duration-150 hover:bg-site-ink/[0.06] hover:text-site-ink'
              }
            >
              {item.title}
            </a>
          </li>
        );
      })}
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

      <Section flush className="pb-16 pt-10 md:pb-24 md:pt-14">
        <div className="border-t border-site-hairline pt-8 lg:grid lg:grid-cols-[232px_minmax(0,760px)] lg:gap-x-16 lg:pt-12 xl:gap-x-24">
          <nav aria-label={contentsLabel} className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7.5rem)] lg:self-start lg:overflow-y-auto">
            <MonoLabel as="p" className="mb-3">
              {contentsLabel}
            </MonoLabel>
            {renderContents(true)}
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
                {renderContents(false)}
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
                  <h2 id={section.id} className="site-h4 max-w-[65ch] !leading-[1.3]">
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
