import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { AlertCircle, Check, KeyRound, Link2Off, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { AuthLayout, AuthSceneArt, Field, PasswordInput, PillButton, fieldDescribedBy, type AuthPanelProps } from '@/components/site';
import {
  checkActionCodeInfo,
  verifyEmail,
  resetPassword,
  verifyResetCode
} from '@/services/authActions';

type ActionMode = 'resetPassword' | 'verifyEmail' | 'recoverEmail' | null;
type ViewState = 'loading' | 'error' | 'success' | 'resetPassword';
type Tone = 'neutral' | 'success' | 'danger';
type FormError = { field: 'newPassword' | 'confirmPassword'; message: string } | null;

const UNKNOWN_ACTION = 'Unknown action type.';

const toneClass: Record<Tone, string> = {
  neutral: 'bg-site-sunken text-site-ink',
  success: 'bg-site-success/10 text-site-success',
  danger: 'bg-site-danger/10 text-site-danger',
};

/** 56px status circle. Passed as the layout's eyebrow so it sits above the heading, outside the h1. */
const StatusIcon = ({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) => (
  <span
    aria-hidden="true"
    className={cn('mx-auto mb-2 flex size-14 items-center justify-center rounded-full [&_svg]:size-6', toneClass[tone])}
  >
    {children}
  </span>
);

const Address = ({ children }: { children: ReactNode }) => (
  <span className="break-all font-medium text-site-ink">{children}</span>
);

const VerifyAction = () => {
  const { t } = useI18n();
  const panel: AuthPanelProps = {
    gradient: 'ocean',
    art: <AuthSceneArt scenes={['health', 'water', 'energy']} />,
    eyebrow: t('common.site.auth.actionEyebrow', 'Your account'),
    headline: t('common.site.auth.actionHeadline', 'Keeping your account safe, and yours.'),
  };
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [viewState, setViewState] = useState<ViewState>('loading');
  const [mode, setMode] = useState<ActionMode>(null);
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Presentational only: shows the validation message beside the field as well as in the toast.
  const [formError, setFormError] = useState<FormError>(null);
  const newPasswordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const oobCode = searchParams.get('oobCode');
  const actionMode = searchParams.get('mode') as ActionMode;

  useEffect(() => {
    handleAction();
  }, [oobCode, actionMode]);

  const handleAction = async () => {
    if (!oobCode) {
      setErrorMessage('Invalid or missing verification code.');
      setViewState('error');
      return;
    }

    try {
      // Check what type of action this is
      const actionInfo = await checkActionCodeInfo(oobCode);
      setEmail(actionInfo.email || '');
      setMode(actionMode);

      switch (actionMode) {
        case 'resetPassword':
          // Verify the code is valid, then show password reset form
          await verifyResetCode(oobCode);
          setViewState('resetPassword');
          break;

        case 'verifyEmail':
          // Apply the email verification
          await verifyEmail(oobCode);
          setViewState('success');
          toast.success(t('common.site.verify.toastVerified', 'Email verified.'));
          setTimeout(() => navigate('/dashboard'), 3000);
          break;

        case 'recoverEmail':
          // Handle email recovery
          await verifyEmail(oobCode);
          setViewState('success');
          toast.success(t('common.site.action.toastRecovered', 'Email restored.'));
          setTimeout(() => navigate('/signin'), 3000);
          break;

        default:
          setErrorMessage(UNKNOWN_ACTION);
          setViewState('error');
      }
    } catch (error: any) {
      console.error('Action handling error:', error);
      setErrorMessage(error.message || 'An error occurred. Please try again.');
      setViewState('error');
      toast.error(error.message || t('common.site.action.toastFailed', 'This link did not work.'));
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      const message = t('common.site.action.mismatch', 'Passwords do not match.');
      toast.error(message);
      setFormError({ field: 'confirmPassword', message });
      confirmPasswordRef.current?.focus();
      return;
    }

    if (newPassword.length < 6) {
      const message = t('common.site.action.tooShort', 'Use at least 6 characters.');
      toast.error(message);
      setFormError({ field: 'newPassword', message });
      newPasswordRef.current?.focus();
      return;
    }

    setFormError(null);

    if (!oobCode) return;

    setIsSubmitting(true);
    try {
      await resetPassword(oobCode, newPassword);
      setViewState('success');
      toast.success(t('common.site.action.toastReset', 'Password updated.'));
      setTimeout(() => navigate('/signin'), 3000);
    } catch (error: any) {
      toast.error(error.message || t('common.site.action.resetFailed', 'We could not update your password. Try again.'));
      setErrorMessage(error.message || t('common.site.action.resetFailed', 'We could not update your password. Try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const signInButton = (
    <PillButton size="lg" className="w-full" onClick={() => navigate('/signin')}>
      {t('common.site.action.backToSignIn', 'Back to log in')}
    </PillButton>
  );

  // Checking the link
  if (viewState === 'loading') {
    return (
      <AuthLayout
        panel={panel}
        eyebrow={
          <StatusIcon>
            <Loader2 className="animate-spin motion-reduce:animate-none" />
          </StatusIcon>
        }
        title={t('common.site.action.loadingTitle', 'Checking your link.')}
      >
        <p role="status" className="text-center text-site-body">
          {t('common.site.action.loadingBody', 'This takes a few seconds…')}
        </p>
      </AuthLayout>
    );
  }

  // The link could not be used
  if (viewState === 'error') {
    const missing = !oobCode;
    const unknown = !missing && errorMessage === UNKNOWN_ACTION;
    const expired = !missing && !unknown && /expired/i.test(errorMessage);

    const title = missing
      ? t('common.site.action.missingTitle', 'Link incomplete.')
      : unknown
      ? t('common.site.action.unknownTitle', 'Link not recognised.')
      : expired
      ? t('common.site.action.expiredTitle', 'Link expired.')
      : t('common.site.action.failedTitle', "Link didn't work.");

    const detail = missing
      ? t('common.site.action.missingBody', 'Part of this link is missing. Open it again from the email we sent you.')
      : unknown
      ? t('common.site.action.unknownBody', "We can't tell what this link is for. Open it again from the email we sent you.")
      : errorMessage;

    const next = missing || unknown
      ? null
      : actionMode === 'resetPassword'
      ? t('common.site.action.nextReset', 'Go back to log in and ask for a new reset link.')
      : actionMode === 'verifyEmail'
      ? t('common.site.action.nextVerify', 'Log in to get a new one.')
      : t('common.site.action.nextOther', 'Log in to carry on.');

    return (
      <AuthLayout
        panel={panel}
        eyebrow={
          <StatusIcon tone="danger">
            <Link2Off />
          </StatusIcon>
        }
        title={title}
        subtitle={
          <span role="alert">
            {detail}
            {next && <> {next}</>}
          </span>
        }
      >
        {signInButton}
      </AuthLayout>
    );
  }

  // Done: the timer set in the handlers moves on after three seconds
  if (viewState === 'success') {
    const toDashboard = mode === 'verifyEmail';
    const title =
      mode === 'verifyEmail'
        ? t('common.site.action.verifiedTitle', 'Email verified.')
        : mode === 'resetPassword'
        ? t('common.site.action.resetDoneTitle', 'Password updated.')
        : t('common.site.action.recoveredTitle', 'Email restored.');

    const subtitle =
      mode === 'verifyEmail' ? (
        email ? (
          <>
            <Address>{email}</Address> {t('common.site.action.verifiedBody', 'is confirmed. Taking you to your dashboard…')}
          </>
        ) : (
          t('common.site.action.verifiedBodyNoEmail', 'Your address is confirmed. Taking you to your dashboard…')
        )
      ) : mode === 'resetPassword' ? (
        email ? (
          <>
            {t('common.site.action.resetDoneBody', 'Use your new password to log in as')} <Address>{email}</Address>
            {'. '}
            {t('common.site.action.toSignIn', 'Taking you to log in…')}
          </>
        ) : (
          t('common.site.action.resetDoneBodyNoEmail', 'Use your new password to log in. Taking you there…')
        )
      ) : email ? (
        <>
          {t('common.site.action.recoveredBody', 'Your login address is back to')} <Address>{email}</Address>
          {'. '}
          {t('common.site.action.toSignIn', 'Taking you to log in…')}
        </>
      ) : (
        t('common.site.action.recoveredBodyNoEmail', 'Your login address is restored. Taking you to log in…')
      );

    return (
      <AuthLayout
        panel={panel}
        eyebrow={
          <StatusIcon tone="success">
            <Check />
          </StatusIcon>
        }
        title={title}
        subtitle={<span role="status">{subtitle}</span>}
      >
        <PillButton size="lg" className="w-full" onClick={() => navigate(toDashboard ? '/dashboard' : '/signin')}>
          {toDashboard
            ? t('common.site.action.openDashboard', 'Open dashboard')
            : t('common.site.action.signIn', 'Log in')}
        </PillButton>
      </AuthLayout>
    );
  }

  // Valid reset link: choose a new password
  const newError = formError?.field === 'newPassword' ? formError.message : undefined;
  const confirmError = formError?.field === 'confirmPassword' ? formError.message : undefined;
  const hint = t('common.site.action.passwordHint', 'At least 6 characters.');

  return (
    <AuthLayout
      panel={panel}
      eyebrow={
        <StatusIcon>
          <KeyRound />
        </StatusIcon>
      }
      title={t('common.site.action.resetTitle', 'Choose a new password.')}
      subtitle={
        email ? (
          <>
            {t('common.site.action.resetFor', 'For')} <Address>{email}</Address>
          </>
        ) : (
          t('common.site.action.resetForNoEmail', 'You will use it the next time you log in.')
        )
      }
      footer={
        <Link to="/signin" className="site-link">
          {t('common.site.action.backToSignIn', 'Back to log in')}
        </Link>
      }
    >
      <form onSubmit={handlePasswordReset} className="space-y-5">
        <Field id="newPassword" label={t('common.site.action.newPassword', 'New password')} hint={hint} error={newError}>
          <PasswordInput
            ref={newPasswordRef}
            id="newPassword"
            name="newPassword"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            disabled={isSubmitting}
            aria-invalid={!!newError}
            aria-describedby={fieldDescribedBy('newPassword', { error: newError, hint })}
          />
        </Field>

        <Field id="confirmPassword" label={t('common.site.action.confirmPassword', 'Confirm password')} error={confirmError}>
          <PasswordInput
            ref={confirmPasswordRef}
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            disabled={isSubmitting}
            aria-invalid={!!confirmError}
            aria-describedby={fieldDescribedBy('confirmPassword', { error: confirmError })}
          />
        </Field>

        {errorMessage && !isSubmitting && (
          <p role="alert" className="flex items-start gap-2 rounded-field bg-site-danger/10 px-3.5 py-3 text-sm text-site-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        )}

        <PillButton type="submit" size="lg" className="!mt-8 w-full" loading={isSubmitting}>
          {t('common.site.action.savePassword', 'Save password')}
        </PillButton>
      </form>
    </AuthLayout>
  );
};

export default VerifyAction;
