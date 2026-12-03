import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';
import { sendEmailVerification } from '@/services/authActions';
import { signOut } from '@/services/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { AuthLayout, AuthWideArt, PillButton, type AuthPanelProps } from '@/components/site';

/** 56px status circle. Passed as the layout's eyebrow so it sits above the heading, outside the h1. */
const StatusIcon = ({ children }: { children: ReactNode }) => (
  <span
    aria-hidden="true"
    className="mx-auto mb-2 flex size-14 items-center justify-center rounded-full bg-site-sunken text-site-ink [&_svg]:size-6"
  >
    {children}
  </span>
);

const EmailVerification = () => {
  const { t } = useI18n();
  const panel: AuthPanelProps = {
    gradient: 'sunrise',
    art: <AuthWideArt scene="team" gradient="ocean" />,
    eyebrow: t('common.site.auth.verifyEyebrow', 'Almost there'),
    headline: t('common.site.auth.verifyHeadline', 'One click in your inbox and your account is ready.'),
  };
  const { user: authUser, loading } = useAuth();
  const [isSending, setIsSending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    // Check if user is logged in
    if (!auth.currentUser) {
      navigate('/signin');
      return;
    }

    // Check if email is already verified
    if (auth.currentUser.emailVerified && authUser) {
      if (authUser.userType === 'partner') {
        // Check partner status
        if (authUser.status === 'pending') {
          navigate('/partner-pending');
        } else {
          navigate('/partner/dashboard');
        }
      } else if (authUser.userType === 'admin') {
        navigate('/admin/dashboard');
      } else {
        // Participant
        navigate('/dashboard');
      }
    }
  }, [navigate, loading, authUser]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleResendEmail = async () => {
    setIsSending(true);
    try {
      await sendEmailVerification();
      toast.success(t('common.site.verify.toastSent', 'Verification email sent. Check your inbox.'));
      setCooldown(60); // 60 second cooldown
    } catch (error: any) {
      toast.error(error.message || t('common.site.verify.toastSendFailed', 'We could not send the email. Try again.'));
    } finally {
      setIsSending(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!auth.currentUser) return;

    setIsChecking(true);
    try {
      await auth.currentUser.reload();

      if (auth.currentUser.emailVerified) {
        toast.success(t('common.site.verify.toastVerified', 'Email verified.'));

        // Get full user data to check type and status
        const { getCurrentUser } = await import('@/services/user');
        const fullUserData = await getCurrentUser();

        if (!fullUserData) {
          toast.error(t('common.site.verify.toastLoadFailed', 'We could not load your account. Log in again.'));
          navigate('/signin');
          return;
        }

        if (fullUserData.userType === 'partner') {
          // Check partner status
          if (fullUserData.status === 'pending') {
            navigate('/partner-pending');
          } else {
            navigate('/partner/dashboard');
          }
        } else if (fullUserData.userType === 'admin') {
          navigate('/admin/dashboard');
        } else {
          // Participant
          navigate('/dashboard');
        }
      } else {
        toast.error(t('common.site.verify.toastNotYet', 'Not verified yet. Open the link in the email we sent, then try again.'));
      }
    } catch (error: any) {
      toast.error(t('common.site.verify.toastCheckFailed', 'We could not check your email. Try again.'));
    } finally {
      setIsChecking(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/signin');
    } catch (error) {
      toast.error(t('common.site.verify.toastSignOutFailed', 'We could not sign you out. Try again.'));
    }
  };

  const email = auth?.currentUser?.email;

  // Session still loading, or signed out and about to be sent to sign-in.
  if (loading || !auth.currentUser) {
    return (
      <AuthLayout
        panel={panel}
        eyebrow={
          <StatusIcon>
            <Loader2 className="animate-spin motion-reduce:animate-none" />
          </StatusIcon>
        }
        title={t('common.site.verify.loadingTitle', 'One moment.')}
      >
        <p role="status" className="text-center text-site-body">
          {loading
            ? t('common.site.verify.loadingSession', 'Checking your account…')
            : t('common.site.verify.loadingSignin', 'Taking you to log in…')}
        </p>
      </AuthLayout>
    );
  }

  const resendDisabled = isSending || cooldown > 0;

  return (
    <AuthLayout
      panel={panel}
      eyebrow={
        <StatusIcon>
          <Mail />
        </StatusIcon>
      }
      title={t('common.site.verify.inboxTitle', 'Check your inbox.')}
      subtitle={
        <>
          {t('common.site.verify.inboxSentTo', 'We sent a verification link to')}{' '}
          {email ? (
            <span className="font-medium text-site-ink [overflow-wrap:anywhere]">{email}</span>
          ) : (
            t('common.site.verify.inboxYourAddress', 'your email address')
          )}
          {'. '}
          {t('common.site.verify.inboxThen', 'Open it, then come back here.')}
        </>
      }
      footer={
        <p>
          {t('common.site.verify.wrongAddress', 'Wrong address?')}{' '}
          <button type="button" onClick={handleSignOut} className="site-link -my-2 py-2">
            {t('common.site.verify.signOut', 'Sign out')}
          </button>
        </p>
      }
    >
      <PillButton size="lg" className="w-full" onClick={handleCheckVerification} loading={isChecking}>
        {t('common.site.verify.confirm', "I've verified")}
      </PillButton>

      <p className="mt-6 text-center text-[15px] leading-6 text-site-body text-pretty">
        {t('common.site.verify.nothingYet', 'Nothing yet? Check your spam folder, or')}{' '}
        {/* Own line in every state, so the page does not shift when the label changes to the countdown. */}
        <span className="block">
        <button
          type="button"
          onClick={handleResendEmail}
          disabled={resendDisabled}
          aria-busy={isSending || undefined}
          className={
            resendDisabled
              ? '-my-2 cursor-not-allowed py-2 font-medium tabular-nums text-site-body'
              : 'site-link -my-2 py-2 font-medium'
          }
        >
          {isSending ? (
            <>
              <Loader2 className="mr-1.5 inline size-4 animate-spin align-[-3px] motion-reduce:animate-none" aria-hidden="true" />
              {t('common.site.verify.sending', 'sending…')}
            </>
          ) : cooldown > 0 ? (
            <>
              {t('common.site.verify.resendIn', 'resend in')} {cooldown}s
            </>
          ) : (
            t('common.site.verify.resend', 'resend the email')
          )}
        </button>
        .
        </span>
      </p>
    </AuthLayout>
  );
};

export default EmailVerification;
