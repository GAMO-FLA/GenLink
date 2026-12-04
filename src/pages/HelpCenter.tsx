import React, { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useSupportNotifications } from "@/hooks/useSupportNotifications";
import { cn } from "@/lib/utils";
import {
  SitePage,
  Section,
  Heading,
  Lede,
  MonoLabel,
  PillButton,
  SiteCard,
  SiteInput,
  SiteFAQ,
  StatusTag,
  EmptyState,
} from "@/components/site";
import {
  Search,
  MessageCircle,
  BookOpen,
  Users,
  Trophy,
  Shield,
  HelpCircle,
  Mail,
  Zap,
  Target,
  CheckCircle,
  Clock,
  AlertTriangle,
  Lightbulb,
  Code,
  Video,
  Upload,
  UserPlus,
  Award,
  Star,
  FileText,
  X,
} from "lucide-react";
import SupportChat from "@/components/support/SupportChat";

const HelpCenter = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { actualTheme } = useTheme();
  const { unreadCount, hasUnread } = useSupportNotifications();
  const [searchQuery, setSearchQuery] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const clearSearch = () => {
    setSearchQuery("");
    searchInputRef.current?.focus();
  };

  // Arrow keys move between the search field and its results; Escape clears.
  const handleSearchKeys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && searchQuery) {
      e.preventDefault();
      clearSearch();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const options = Array.from(resultsRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    if (options.length === 0) return;
    e.preventDefault();
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === "ArrowDown" ? index + 1 : index - 1;
    if (next < 0) searchInputRef.current?.focus();
    else options[Math.min(next, options.length - 1)].focus();
  };

  // User Guide content (icons fixed, text from i18n)
  const guideIcons = [UserPlus, Search, Users, Code, Upload, Award];
  const userGuideSteps = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6].map((i) => ({
        icon: guideIcons[i - 1],
        title: t(`common.helpCenter.guideStep${i}Title`, ''),
        description: t(`common.helpCenter.guideStep${i}Desc`, ''),
        details: [
          t(`common.helpCenter.guideStep${i}Detail1`, ''),
          t(`common.helpCenter.guideStep${i}Detail2`, ''),
          t(`common.helpCenter.guideStep${i}Detail3`, ''),
          t(`common.helpCenter.guideStep${i}Detail4`, ''),
        ],
      })),
    [t]
  );

  // Challenge Rules content (icons fixed, text from i18n)
  const rulesIcons = [CheckCircle, Clock, FileText, AlertTriangle, Trophy, Shield];
  const challengeRules = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6].map((i) => {
        const ruleStrings = [
          t(`common.helpCenter.rules${i}Rule1`, ''),
          t(`common.helpCenter.rules${i}Rule2`, ''),
          t(`common.helpCenter.rules${i}Rule3`, ''),
          t(`common.helpCenter.rules${i}Rule4`, ''),
        ].filter(Boolean);
        return {
          icon: rulesIcons[i - 1],
          category: t(`common.helpCenter.rulesCat${i}`, ''),
          rules: ruleStrings,
        };
      }),
    [t]
  );

  // Quick Tips content (icons fixed, text from i18n)
  const tipsIcons = [Lightbulb, Video, FileText, Users, Target, Star, MessageCircle, Code];
  const quickTips = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
        icon: tipsIcons[i - 1],
        tip: t(`common.helpCenter.tip${i}Title`, ''),
        description: t(`common.helpCenter.tip${i}Desc`, ''),
      })),
    [t]
  );

  const popularFaqs = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
        question: t(`common.helpCenter.faq${i}Question`, ''),
        answer: t(`common.helpCenter.faq${i}Answer`, ''),
      })),
    [t]
  );

  const quickLinks = [
    { icon: BookOpen, label: t('common.helpCenter.userGuide', 'User guide'), href: "#guide" },
    { icon: Target, label: t('common.helpCenter.challengeRules', 'Challenge rules'), href: "#rules" },
    { icon: Zap, label: t('common.helpCenter.quickTips', 'Quick tips'), href: "#tips" },
    { icon: Mail, label: t('common.helpCenter.contactUs', 'Contact us'), href: "#contact" },
  ];

  // Search functionality - search across all content
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;

    const query = searchQuery.toLowerCase();
    const results: { type: string; title: string; content: string; section: string }[] = [];

    // Search FAQs
    popularFaqs.forEach((faq) => {
      if (
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query)
      ) {
        results.push({
          type: "faq",
          title: faq.question,
          content: faq.answer.slice(0, 150) + "...",
          section: "faq",
        });
      }
    });

    // Search User Guide
    userGuideSteps.forEach((step) => {
      if (
        step.title.toLowerCase().includes(query) ||
        step.description.toLowerCase().includes(query) ||
        step.details.some((d) => d.toLowerCase().includes(query))
      ) {
        results.push({
          type: "guide",
          title: step.title,
          content: step.description,
          section: "guide",
        });
      }
    });

    // Search Challenge Rules
    challengeRules.forEach((rule) => {
      if (
        rule.category.toLowerCase().includes(query) ||
        rule.rules.some((r) => r.toLowerCase().includes(query))
      ) {
        results.push({
          type: "rules",
          title: rule.category,
          content: rule.rules.slice(0, 2).join(". "),
          section: "rules",
        });
      }
    });

    // Search Quick Tips
    quickTips.forEach((tip) => {
      if (
        tip.tip.toLowerCase().includes(query) ||
        tip.description.toLowerCase().includes(query)
      ) {
        results.push({
          type: "tips",
          title: tip.tip,
          content: tip.description,
          section: "tips",
        });
      }
    });

    return results;
  }, [searchQuery]);

  const filteredFaqs = popularFaqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const resultLabels: Record<string, string> = {
    faq: t('common.helpCenter.faqLabel', 'FAQ'),
    guide: t('common.helpCenter.guideLabel', 'Guide'),
    rules: t('common.helpCenter.rulesLabel', 'Rules'),
    tips: t('common.helpCenter.tipLabel', 'Tip'),
  };

  const categoryNotes = [
    t('common.site.help.catGuide', 'Six steps from sign-up to your first submission.'),
    t('common.site.help.catRules', 'What every challenge expects of you.'),
    t('common.site.help.catTips', 'Short advice for a stronger entry.'),
    t('common.site.help.catContact', 'Talk to the support team.'),
  ];

  const unreadBadge = (className: string) =>
    hasUnread && (
      <span
        className={cn(
          "absolute flex h-5 min-w-5 items-center justify-center rounded-full bg-site-danger px-1 text-xs font-semibold tabular-nums text-[#fff]",
          className
        )}
      >
        {unreadCount}
      </span>
    );

  return (
    <>
      <SitePage>
        {/* Head and search */}
        <Section width="narrow" className="relative z-20 pt-12 md:pt-20">
          <div className="text-center">
            <Heading level={1}>{t('common.site.help.title', 'How can we help?')}</Heading>
            <Lede className="mx-auto mt-5 max-w-xl">
              {t('common.site.help.lede', 'Search the guide, the rules and common questions, or talk to our support team.')}
            </Lede>
          </div>

          <div className="relative mx-auto mt-10 max-w-2xl" role="search" onKeyDown={handleSearchKeys}>
            <Search
              className="pointer-events-none absolute left-5 top-1/2 z-10 size-5 -translate-y-1/2 text-site-body"
              aria-hidden="true"
            />
            <SiteInput
              ref={searchInputRef}
              type="search"
              inputMode="search"
              autoComplete="off"
              aria-label={t('common.site.help.searchLabel', 'Search help')}
              placeholder={t('common.helpCenter.searchPlaceholder', 'Search for help articles...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-[52px] rounded-full pl-[52px] pr-14 shadow-site [&::-webkit-search-cancel-button]:appearance-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label={t('common.site.help.clearSearch', 'Clear search')}
                className="absolute right-1.5 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-site-body transition-colors duration-150 hover:bg-site-ink/[0.06] hover:text-site-ink"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}

            {/* Search results */}
            {searchResults && searchResults.length > 0 && (
              <div ref={resultsRef} className="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-card border border-site-hairline bg-site-card p-2 text-left shadow-site-lg dark:border-site-ink/20">
                <MonoLabel as="p" className="px-3 py-2 tabular-nums" aria-live="polite">
                  {searchResults.length} {searchResults.length !== 1 ? t('common.helpCenter.resultsFound', 'results found') : t('common.helpCenter.resultFound', 'result found')}
                </MonoLabel>
                {searchResults.map((result, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      scrollToSection(result.section);
                      setSearchQuery("");
                    }}
                    className="block w-full rounded-field p-3 text-left transition-colors duration-150 hover:bg-site-ink/[0.05]"
                  >
                    <span className="flex items-center gap-2.5">
                      <StatusTag>{resultLabels[result.type] ?? resultLabels.tips}</StatusTag>
                      <span className="min-w-0 truncate text-sm font-medium text-site-ink">{result.title}</span>
                    </span>
                    <span className="mt-1.5 block text-sm text-site-body line-clamp-2">{result.content}</span>
                  </button>
                ))}
              </div>
            )}

            {searchResults && searchResults.length === 0 && searchQuery && (
              <div
                className="absolute inset-x-0 top-full z-30 mt-2 rounded-card border border-site-hairline bg-site-card p-6 text-center shadow-site-lg dark:border-site-ink/20"
                aria-live="polite"
              >
                <HelpCircle className="mx-auto mb-3 size-6 text-site-body" aria-hidden="true" />
                <p className="break-words text-sm text-site-body">
                  {t('common.helpCenter.noResultsPrefix', 'No results for')} "{searchQuery}"
                </p>
                {user ? (
                  <PillButton variant="ghost" size="sm" onClick={() => setIsChatOpen(true)} className="mt-3 h-10">
                    {t('common.helpCenter.contactSupport', 'Contact support')}
                  </PillButton>
                ) : (
                  <PillButton asChild variant="ghost" size="sm" className="mt-3 h-10">
                    <Link to="/signin?redirect=/help">{t('common.helpCenter.signInToGetSupport', 'Log in to get support')}</Link>
                  </PillButton>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* Categories */}
        <Section flush className="pt-10 md:pt-14">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {quickLinks.map((link, i) => (
              <SiteCard
                key={i}
                as="button"
                {...({ type: "button" } as object)}
                interactive
                onClick={() => scrollToSection(link.href.replace("#", ""))}
                className="!flex h-full w-full flex-col text-left"
              >
                <span className="flex size-11 items-center justify-center rounded-full bg-site-sunken text-site-ink" aria-hidden="true">
                  <link.icon className="size-5" />
                </span>
                <span className="site-h4 mt-5 block sm:mt-8">{link.label}</span>
                <span className="mt-2 block text-sm leading-6 text-site-body text-pretty">{categoryNotes[i]}</span>
              </SiteCard>
            ))}
          </div>
        </Section>

        {/* User guide */}
        <Section id="guide" className="scroll-mt-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <MonoLabel as="p">{t('common.helpCenter.userGuide', 'User guide')}</MonoLabel>
              <Heading level={3} as="h2" className="mt-4">{t('common.helpCenter.gettingStarted', 'Getting started with GenLink')}</Heading>
              <p className="mt-4 leading-7 text-site-body text-pretty">
                {t('common.helpCenter.gettingStartedDesc', 'Follow these steps to go from sign-up to submitting your first winning project.')}
              </p>
            </div>
            <SiteFAQ
              className="lg:col-span-8"
              items={userGuideSteps.map((step) => ({
                q: step.title,
                a: (
                  <>
                    <p>{step.description}</p>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-site-body/60">
                      {step.details.map((detail, j) => (
                        <li key={j}>{detail}</li>
                      ))}
                    </ul>
                  </>
                ),
              }))}
            />
          </div>
        </Section>

        {/* Challenge rules */}
        <Section id="rules" className="scroll-mt-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <MonoLabel as="p">{t('common.helpCenter.challengeRules', 'Challenge rules')}</MonoLabel>
              <Heading level={3} as="h2" className="mt-4">{t('common.helpCenter.rulesGuidelines', 'Rules and guidelines')}</Heading>
              <p className="mt-4 leading-7 text-site-body text-pretty">
                {t('common.helpCenter.rulesDesc', 'Fair play is essential. Please review these rules before participating in any challenge.')}
              </p>
            </div>
            <SiteFAQ
              className="lg:col-span-8"
              items={challengeRules.map((ruleSet) => ({
                q: ruleSet.category,
                a: (
                  <ul className="list-disc space-y-1.5 pl-5 marker:text-site-body/60">
                    {ruleSet.rules.map((rule, j) => (
                      <li key={j}>{rule}</li>
                    ))}
                  </ul>
                ),
              }))}
            />
          </div>
        </Section>

        {/* Quick tips */}
        <Section id="tips" className="scroll-mt-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <MonoLabel as="p">{t('common.helpCenter.quickTips', 'Quick tips')}</MonoLabel>
              <Heading level={3} as="h2" className="mt-4">{t('common.helpCenter.proTips', 'Pro tips for success')}</Heading>
              <p className="mt-4 leading-7 text-site-body text-pretty">
                {t('common.helpCenter.proTipsDesc', 'Learn from experienced participants and increase your chances of winning.')}
              </p>
            </div>
            <ul className="grid border-t border-site-hairline sm:grid-cols-2 sm:gap-x-10 lg:col-span-8">
              {quickTips.map((tip, i) => (
                <li key={i} className="flex gap-4 border-b border-site-hairline py-5">
                  <tip.icon className="mt-1 size-5 shrink-0 text-site-ink" aria-hidden="true" />
                  <div className="min-w-0">
                    <h3 className="text-lg font-medium text-site-ink">{tip.tip}</h3>
                    <p className="mt-1 text-sm leading-6 text-site-body text-pretty">{tip.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* Questions */}
        <Section id="faq" className="scroll-mt-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <MonoLabel as="p">{t('common.helpCenter.faqLabel', 'FAQ')}</MonoLabel>
              <Heading level={3} as="h2" className="mt-4">{t('common.helpCenter.faq', 'Frequently asked questions')}</Heading>
            </div>
            <div className="lg:col-span-8">
              {filteredFaqs.length > 0 && (
                <SiteFAQ items={filteredFaqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />
              )}

              {filteredFaqs.length === 0 && searchQuery && (
                <EmptyState
                  icon={<HelpCircle />}
                  title={t('common.helpCenter.noResultsFound', 'No results found')}
                  description={t('common.helpCenter.tryDifferentKeywords', 'Try searching with different keywords or contact our support team.')}
                  action={
                    <PillButton variant="outline" onClick={() => setSearchQuery("")}>
                      {t('common.site.help.clearSearch', 'Clear search')}
                    </PillButton>
                  }
                />
              )}
            </div>
          </div>
        </Section>

        {/* Contact */}
        <Section id="contact" className="scroll-mt-10 pb-16 md:pb-24">
          <SiteCard className="px-6 py-14 text-center md:py-20">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-site-sunken text-site-ink" aria-hidden="true">
              <MessageCircle className="size-5" />
            </span>
            <Heading level={2} className="mt-6">{t('common.helpCenter.stillNeedHelp', 'Still need help?')}</Heading>
            <Lede className="mx-auto mt-5 max-w-xl">
              {user
                ? t('common.helpCenter.supportSignedIn', "Our support team is here to help. Start a conversation and we'll get back to you as soon as possible.")
                : t('common.helpCenter.supportSignedOut', "Log in to your account to start a support conversation with our team.")}
            </Lede>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {user ? (
                <PillButton size="lg" onClick={() => setIsChatOpen(true)} className="relative">
                  <MessageCircle aria-hidden="true" />
                  {hasUnread ? t('common.helpCenter.viewMessages', 'View messages') : t('common.helpCenter.startSupportChat', 'Start support chat')}
                  {unreadBadge("-right-1.5 -top-1.5")}
                </PillButton>
              ) : (
                <>
                  <PillButton asChild size="lg">
                    <Link to="/signin">{t('common.helpCenter.signInToGetSupport', 'Log in to get support')}</Link>
                  </PillButton>
                  <PillButton asChild size="lg" variant="outline">
                    <a href="mailto:support@genlink.africa">
                      <Mail aria-hidden="true" />
                      {t('common.helpCenter.emailUs', 'Email us')}
                    </a>
                  </PillButton>
                </>
              )}
            </div>
          </SiteCard>
        </Section>
      </SitePage>

      <div className={cn(actualTheme === "dark" ? "dark" : "")}>
        {/* Floating chat button with notification badge when chat is closed */}
        {user && !isChatOpen && (
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            aria-label={t('common.site.help.openChat', 'Open support chat')}
            className="fixed bottom-6 right-6 z-40 flex size-14 items-center justify-center rounded-full bg-site-ink text-site-canvas shadow-site-lg transition-opacity duration-150 hover:opacity-90"
          >
            <MessageCircle className="size-6" aria-hidden="true" />
            {unreadBadge("-right-1 -top-1")}
          </button>
        )}

        {/* Support Chat Component */}
        {user && <SupportChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
      </div>
    </>
  );
};

export default HelpCenter;
