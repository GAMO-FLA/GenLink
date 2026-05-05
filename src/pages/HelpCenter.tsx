import React, { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useSupportNotifications } from "@/hooks/useSupportNotifications";
import { cn } from "@/lib/utils";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  ArrowRight,
  Code,
  Video,
  Upload,
  UserPlus,
  Award,
  Star,
  FileText,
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
    { icon: BookOpen, label: t('common.helpCenter.userGuide', 'User Guide'), href: "#guide" },
    { icon: Target, label: t('common.helpCenter.challengeRules', 'Challenge Rules'), href: "#rules" },
    { icon: Zap, label: t('common.helpCenter.quickTips', 'Quick Tips'), href: "#tips" },
    { icon: Mail, label: t('common.helpCenter.contactUs', 'Contact Us'), href: "#contact" },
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

  return (
    <div className={cn("min-h-screen flex flex-col", actualTheme === "dark" ? "dark" : "")}>
      <div className="bg-background text-foreground flex-1">
        <Header />

        {/* Hero Section */}
        <section className="relative pt-24 pb-16">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-30" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl opacity-30" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">

              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                {t('common.helpCenter.title', 'How can we help you?')}
              </h1>

              <p className="text-lg text-muted-foreground mb-8">
                {t('common.helpCenter.subtitle', 'Find answers to common questions, learn how to use GenLink, or get in touch with our support team.')}
              </p>

              {/* Search Bar */}
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
                <Input
                  type="text"
                  placeholder={t('common.helpCenter.searchPlaceholder', 'Search for help articles...')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-6 text-lg rounded-xl border-2 focus:border-primary relative z-10"
                />

                {/* Search Results Dropdown */}
                {searchResults && searchResults.length > 0 && (
                  <div
                    className={cn(
                      "absolute left-0 right-0 top-full mt-2 rounded-xl border shadow-xl max-h-96 overflow-y-auto z-[9999]",
                      actualTheme === "dark"
                        ? "bg-slate-900 border-slate-700"
                        : "bg-white border-slate-200"
                    )}
                  >
                    <div className="p-2">
                      <p className="text-xs text-muted-foreground px-3 py-2">
                        {searchResults.length} {searchResults.length !== 1 ? t('common.helpCenter.resultsFound', 'results found') : t('common.helpCenter.resultFound', 'result found')}
                      </p>
                      {searchResults.map((result, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            scrollToSection(result.section);
                            setSearchQuery("");
                          }}
                          className={cn(
                            "w-full text-left p-3 rounded-lg transition-colors",
                            "hover:bg-muted/50"
                          )}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={cn(
                                "text-xs px-2 py-0.5 rounded-full",
                                result.type === "faq" && "bg-blue-500/20 text-blue-500",
                                result.type === "guide" && "bg-green-500/20 text-green-500",
                                result.type === "rules" && "bg-yellow-500/20 text-yellow-500",
                                result.type === "tips" && "bg-purple-500/20 text-purple-500"
                              )}
                            >
                              {result.type === "faq"
                                ? t('common.helpCenter.faqLabel', 'FAQ')
                                : result.type === "guide"
                                  ? t('common.helpCenter.guideLabel', 'Guide')
                                  : result.type === "rules"
                                    ? t('common.helpCenter.rulesLabel', 'Rules')
                                    : t('common.helpCenter.tipLabel', 'Tip')}
                            </span>
                            <span className="font-medium text-sm">{result.title}</span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {result.content}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults && searchResults.length === 0 && searchQuery && (
                  <div
                    className={cn(
                      "absolute left-0 right-0 top-full mt-2 rounded-xl border shadow-xl p-6 text-center z-[9999]",
                      actualTheme === "dark"
                        ? "bg-slate-900 border-slate-700"
                        : "bg-white border-slate-200"
                    )}
                  >
                    <HelpCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      {t('common.helpCenter.noResultsPrefix', 'No results for')} "{searchQuery}"
                    </p>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => setIsChatOpen(true)}
                      className="mt-2"
                    >
                      {t('common.helpCenter.contactSupport', 'Contact Support')}
                    </Button>
                  </div>
                )}
              </div>

              {/* Quick Links */}
              <div className="flex flex-wrap justify-center gap-3 mt-6">
                {quickLinks.map((link, i) => (
                  <button
                    key={i}
                    onClick={() => scrollToSection(link.href.replace("#", ""))}
                    className={cn(
                      "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      "bg-card border border-border hover:border-primary/50 hover:bg-primary/5"
                    )}
                  >
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* User Guide Section */}
        <section className="py-16 border-t border-border" id="guide">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 text-green-600 text-sm font-medium mb-4">
                  <BookOpen className="h-4 w-4" />
                  {t('common.helpCenter.userGuide', 'User Guide')}
                </div>
                <h2 className="text-3xl font-bold mb-4">{t('common.helpCenter.gettingStarted', 'Getting Started with GenLink')}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  {t('common.helpCenter.gettingStartedDesc', 'Follow these steps to go from sign-up to submitting your first winning project.')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userGuideSteps.map((step, i) => (
                  <div
                    key={i}
                    className={cn(
                      "p-6 rounded-xl border transition-all",
                      actualTheme === "dark"
                        ? "bg-slate-800/50 border-slate-700 hover:border-green-500/50"
                        : "bg-white border-slate-200 hover:border-green-500/50"
                    )}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-green-500/10">
                        <step.icon className="h-5 w-5 text-green-500" />
                      </div>
                      <h3 className="font-semibold">{step.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">{step.description}</p>
                    <ul className="space-y-2">
                      {step.details.map((detail, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm">
                          <ArrowRight className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Challenge Rules Section */}
        <section className="py-16 border-t border-border" id="rules">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-600 text-sm font-medium mb-4">
                  <Target className="h-4 w-4" />
                  {t('common.helpCenter.challengeRules', 'Challenge Rules')}
                </div>
                <h2 className="text-3xl font-bold mb-4">{t('common.helpCenter.rulesGuidelines', 'Rules & Guidelines')}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  {t('common.helpCenter.rulesDesc', 'Fair play is essential. Please review these rules before participating in any challenge.')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {challengeRules.map((ruleSet, i) => (
                  <div
                    key={i}
                    className={cn(
                      "p-6 rounded-xl border transition-all",
                      actualTheme === "dark"
                        ? "bg-slate-800/50 border-slate-700"
                        : "bg-white border-slate-200"
                    )}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-yellow-500/10">
                        <ruleSet.icon className="h-5 w-5 text-yellow-500" />
                      </div>
                      <h3 className="font-semibold">{ruleSet.category}</h3>
                    </div>
                    <ul className="space-y-3">
                      {ruleSet.rules.map((rule, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Quick Tips Section */}
        <section className="py-16 border-t border-border" id="tips">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 text-purple-600 text-sm font-medium mb-4">
                  <Zap className="h-4 w-4" />
                  {t('common.helpCenter.quickTips', 'Quick Tips')}
                </div>
                <h2 className="text-3xl font-bold mb-4">{t('common.helpCenter.proTips', 'Pro Tips for Success')}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  {t('common.helpCenter.proTipsDesc', 'Learn from experienced participants and increase your chances of winning.')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickTips.map((tip, i) => (
                  <div
                    key={i}
                    className={cn(
                      "p-5 rounded-xl border transition-all group hover:border-purple-500/50",
                      actualTheme === "dark"
                        ? "bg-slate-800/50 border-slate-700"
                        : "bg-white border-slate-200"
                    )}
                  >
                    <div className="p-2 rounded-lg bg-purple-500/10 w-fit mb-3 group-hover:scale-110 transition-transform">
                      <tip.icon className="h-5 w-5 text-purple-500" />
                    </div>
                    <h3 className="font-semibold mb-2 group-hover:text-purple-500 transition-colors">
                      {tip.tip}
                    </h3>
                    <p className="text-sm text-muted-foreground">{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 border-t border-border" id="faq">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8 text-center">
              {t('common.helpCenter.faq', 'Frequently Asked Questions')}
            </h2>

            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="space-y-4">
                {filteredFaqs.map((faq, i) => (
                  <AccordionItem
                    key={i}
                    value={`faq-${i}`}
                    className={cn(
                      "border border-border rounded-xl px-6",
                      "bg-card data-[state=open]:border-primary/50"
                    )}
                  >
                    <AccordionTrigger className="text-left font-medium hover:no-underline py-4">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              {filteredFaqs.length === 0 && searchQuery && (
                <div className="text-center py-12">
                  <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t('common.helpCenter.noResultsFound', 'No results found')}</h3>
                  <p className="text-muted-foreground">
                    {t('common.helpCenter.tryDifferentKeywords', 'Try searching with different keywords or contact our support team.')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Contact Support Section */}
        <section className="py-16 border-t border-border" id="contact">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto mb-6">
                <MessageCircle className="h-8 w-8 text-primary" />
              </div>

              <h2 className="text-2xl font-bold mb-4">{t('common.helpCenter.stillNeedHelp', 'Still need help?')}</h2>

              <p className="text-muted-foreground mb-8">
                {user
                  ? t('common.helpCenter.supportSignedIn', "Our support team is here to help. Start a conversation and we'll get back to you as soon as possible.")
                  : t('common.helpCenter.supportSignedOut', "Sign in to your account to start a support conversation with our team.")}
              </p>

              {user ? (
                <Button
                  size="lg"
                  onClick={() => setIsChatOpen(true)}
                  className="gap-2 relative"
                >
                  <MessageCircle className="h-5 w-5" />
                  {hasUnread ? t('common.helpCenter.viewMessages', 'View Messages') : t('common.helpCenter.startSupportChat', 'Start Support Chat')}
                  {hasUnread && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg">
                    <Link to="/signin">{t('common.helpCenter.signInToGetSupport', 'Sign In to Get Support')}</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <a href="mailto:support@genlink.africa">
                      <Mail className="h-5 w-5 mr-2" />
                      {t('common.helpCenter.emailUs', 'Email Us')}
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        <Footer />
      </div>

      {/* Floating chat button with notification badge when chat is closed */}
      {user && !isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className={cn(
            "fixed bottom-6 right-6 z-40 p-4 rounded-full shadow-lg transition-all hover:scale-110",
            actualTheme === "dark"
              ? "bg-primary text-primary-foreground"
              : "bg-primary text-primary-foreground"
          )}
        >
          <MessageCircle className="h-6 w-6" />
          {hasUnread && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Support Chat Component */}
      {user && <SupportChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
    </div>
  );
};

export default HelpCenter;
