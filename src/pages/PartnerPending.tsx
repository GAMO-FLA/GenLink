import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Mail } from 'lucide-react';
import { signOut } from '@/services/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { AuthLayout, MonoLabel, PillButton } from '@/components/site';

const PartnerPending = () => {
  const { t } = useI18n();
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
    },
  ];

  return (
    <AuthLayout
      title={
        <>
          <span
            aria-hidden="true"
            className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-site-sunken text-site-ink [&_svg]:size-6"
          >
            <Clock />
          </span>
          {t('common.site.pending.title', 'Application received.')}
        </>
      }
      subtitle={
        <>
          {t('common.site.pending.body', 'Our team is reviewing your partner application. We will email')}{' '}
          {email ? (
            <span className="break-all font-medium text-site-ink">{email}</span>
          ) : (
            t('common.site.pending.you', 'you')
          )}{' '}
          {t('common.site.pending.bodyEnd', 'with the decision.')}
        </>
      }
      footer={
        <p className="text-site-body">
          {t('common.site.pending.question', 'Have a question?')}{' '}
          <a href="mailto:info@genlink.africa" className="site-link -my-2 py-2 font-medium">
            {t('common.site.pending.contact', 'Email support')}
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
            <span
              className={cn(
                'min-w-0 flex-1 text-[15px] leading-6',
                step.status === 'upcoming' ? 'text-site-body' : 'font-medium text-site-ink',
              )}
            >
              {step.title}
            </span>
            <MonoLabel className="shrink-0">{step.label}</MonoLabel>
          </li>
        ))}
      </ol>

      <PillButton asChild variant="primary" size="lg" className="mt-8 w-full">
        <Link to="/" onClick={() => handleLogOut()}>
          {t('common.site.pending.signOut', 'Sign out')}
        </Link>
      </PillButton>
    </AuthLayout>
  );
};

export default PartnerPending;
