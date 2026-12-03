import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { MailCheck } from 'lucide-react';
import { sendPasswordReset } from '@/services/authActions';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import {
  AuthDeckArt,
  AuthLayout,
  AuthMobileDeck,
  Field,
  PillButton,
  SiteInput,
  tapAreaClass,
  type AuthPanelProps,
  type SceneKey,
} from '@/components/site';

// A still deck like sign-in's, with the water scene in front. Sending the link brings the next card forward.
const SCENES: SceneKey[] = ['water', 'mobileMoney', 'logistics'];

// Focus the field on load only where it will not pop a keyboard over the page.
const autoFocusEmail = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

const ForgotPassword = () => {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await sendPasswordReset(email);
      setIsEmailSent(true);
      toast.success(t('common.auth.resetInstructionsSent', 'Reset instructions sent to your email!'));
    } catch (error: any) {
      toast.error(error.message || t('common.auth.resetInstructionsFailed', 'Failed to send reset instructions. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const active = isEmailSent ? 1 : 0;
  const panel: AuthPanelProps = {
    gradient: 'ocean',
    art: <AuthDeckArt scenes={SCENES} active={active} />,
    eyebrow: t('common.site.auth.forgotEyebrow', 'Account help'),
    headline: t('common.site.auth.forgotHeadline', 'It happens. A new password is one email away.'),
  };
  const mobileArt = <AuthMobileDeck scenes={SCENES} active={active} />;

  if (isEmailSent) {
    return (
      <AuthLayout
        panel={panel}
        mobileArt={mobileArt}
        title={t('common.site.forgot.sentTitle', 'Check your email.')}
        subtitle={t('common.site.forgot.sentSubtitle', 'If an account uses this address, a reset link is on its way.')}
        footer={
          <p>
            {t('common.site.forgot.wrongAddress', 'Wrong address?')}{' '}
            <button type="button" onClick={() => setIsEmailSent(false)} className={cn('site-link', tapAreaClass)}>
              {t('common.site.forgot.tryAnother', 'Try another')}
            </button>
          </p>
        }
      >
        <div role="status" className="flex items-center gap-3.5 rounded-card border border-site-hairline bg-site-card p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-site-success/10 text-site-success">
            <MailCheck className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="site-mono text-site-body">{t('common.site.forgot.sentTo', 'Sent to')}</p>
            <p className="mt-0.5 break-all font-medium text-site-ink">{email}</p>
          </div>
        </div>
        <PillButton asChild size="lg" className="mt-8 w-full">
          <Link to="/signin">{t('common.site.forgot.backToSignIn', 'Back to log in')}</Link>
        </PillButton>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      panel={panel}
      mobileArt={mobileArt}
      title={t('common.site.forgot.title', 'Reset your password.')}
      subtitle={t('common.site.forgot.subtitle', 'Enter your account email and we will send you a reset link.')}
      footer={
        <p>
          {t('common.site.forgot.remember', 'Remembered it?')}{' '}
          <Link to="/signin" className={cn('site-link', tapAreaClass)}>
            {t('common.site.signIn.submit', 'Log in')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit}>
        <Field id="email" label={t('common.auth.email', 'Email')}>
          <SiteInput
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="send"
            autoFocus={autoFocusEmail}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <PillButton type="submit" size="lg" loading={isLoading} className="mt-8 w-full">
          {t('common.site.forgot.submit', 'Send reset link')}
        </PillButton>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
