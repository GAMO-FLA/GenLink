import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Mail } from 'lucide-react';
import { signOut } from '@/services/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { AuthLayout, AuthWideArt, MonoLabel, PillButton, type AuthPanelProps } from '@/components/site';

const PartnerPending = () => {
  const { t } = useI18n();
  const panel: AuthPanelProps = {
    gradient: 'blossom',
    art: <AuthWideArt scene="podium" gradient="sunrise" />,
    eyebrow: t('common.site.auth.runEyebrow', 'For organizations'),
    headline: t('common.site.auth.pendingHeadline', 'Once you are approved, you can post your first challenge.'),
  };
  const { user } = useAuth();
  const email = user?.email;

  const handleLogOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const steps = [
    {
      icon: Check,
      status: 'completed',
      label: t('common.site.pending.stepDone', 'Done'),
      title: t('common.site.pending.step1', 'Application sent'),
    },
    {
      icon: Clock,
      status: 'current',
      label: t('common.site.pending.stepNow', 'Now'),
      title: t('common.site.pending.step2', 'Under review'),
    },
    {
      icon: Mail,
      status: 'upcoming',
      label: t('common.site.pending.stepNext', 'Next'),
      title: t('common.site.pending.step3', 'Decision by email'),
      detail: t('common.site.pending.step3Detail', 'Within 2-3 business days'),
    },
  ];

  return (
    <AuthLayout
      panel={panel}
      // The status circle goes in the eyebrow slot so it sits above the heading, outside the h1.
      eyebrow={
        <span
          aria-hidden="true"
          className="mx-auto mb-2 flex size-14 items-center justify-center rounded-full bg-site-sunken text-site-ink [&_svg]:size-6"
        >
          <Clock />
        </span>
      }
      title={t('common.site.pending.title', 'Application received.')}
      subtitle={
        <>
          {t('common.site.pending.body', 'Our team is reviewing your partner application. We will email')}{' '}
          {email ? (
            <span className="font-medium text-site-ink [overflow-wrap:anywhere]">{email}</span>
          ) : (
            t('common.site.pending.you', 'you')
          )}{' '}
          {t('common.site.pending.bodyEnd', 'with the decision.')}
        </>
      }
      footer={
        <p>
          {t('common.site.pending.question', 'Have a question?')}{' '}
          <a href="mailto:info@genlink.africa" className="site-link -my-2 inline-block py-2 [overflow-wrap:anywhere]">
            info@genlink.africa
          </a>{' '}
          {t('common.site.pending.or', 'or')}{' '}
          <a href="https://genlink.africa/contact" className="site-link -my-2 inline-block py-2">
            {t('common.site.pending.contact', 'contact support')}
          </a>
        </p>
      }
    >
      <ol className="rounded-card border border-site-hairline bg-site-card px-5">
        {steps.map((step, index) => (
          <li
            key={step.status}
            aria-current={step.status === 'current' ? 'step' : undefined}
            className={cn('flex items-center gap-3 py-4', index > 0 && 'border-t border-site-hairline')}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4',
                step.status === 'completed' && 'bg-site-success/10 text-site-success',
                step.status === 'current' && 'bg-site-ink text-site-canvas',
                step.status === 'upcoming' && 'bg-site-sunken text-site-body',
              )}
            >
              <step.icon />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  'block text-[15px] leading-6',
                  step.status === 'upcoming' ? 'text-site-body' : 'font-medium text-site-ink',
                )}
              >
                {step.title}
              </span>
              {step.detail && <span className="block text-sm leading-5 text-site-body tabular-nums">{step.detail}</span>}
            </span>
            <MonoLabel className="shrink-0">{step.label}</MonoLabel>
          </li>
        ))}
      </ol>

      <PillButton asChild variant="primary" size="lg" className="mt-8 w-full">
        <Link to="/" onClick={() => handleLogOut()}>
          {t('common.site.pending.home', 'Back to home')}
        </Link>
      </PillButton>
    </AuthLayout>
  );
};

export default PartnerPending;
