import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { signIn } from '@/services/auth';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';
import { signOut } from '@/services/auth';
import { useI18n } from '@/contexts/I18nContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { AuthDeckArt, AuthLayout, AuthMobileDeck, Field, PasswordInput, PillButton, SiteInput, safeInternalPath, tapAreaClass, type SceneKey } from '@/components/site';

// A still deck, the same art as sign-up's panel, with the health scene in front.
const SCENES: SceneKey[] = ['health', 'education', 'energy'];

// Focus the first field on load only where it will not pop a keyboard over the page.
const autoFocusEmail = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

const SignIn = () => {
  const { t } = useI18n();
  const { user, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');

  // Get redirect parameter from URL
  const searchParams = new URLSearchParams(location.search);
  // Only paths inside this site are followed; anything else is ignored.
  const redirectUrl = safeInternalPath(searchParams.get('redirect'));

  // Redirect already-authenticated users away from login
  useEffect(() => {
    if (!authLoading && user) {
      if (redirectUrl) {
        navigate(redirectUrl, { replace: true });
      } else if (user.userType === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.userType === 'partner') {
        navigate('/partner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, authLoading, navigate, redirectUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { user } = await signIn({ email, password });

      if (!user) {
        throw new Error('No user returned from log in');
      }

      // Check email verification for partners and participants (but not admins)
      if (!user.emailVerified && user.userType !== 'admin') {
        toast.info(t('common.auth.verifyEmailPrompt', 'Please verify your email to continue'));
        navigate('/email-verification');
        return;
      }

      // If there's a redirect URL, use it (allow all users, but they may be restricted on the target page)
      if (redirectUrl) {
        navigate(redirectUrl);
        return;
      }

      // Redirect based on user role
      if (user.userType === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.userType === 'partner') {
        if (user.status === 'pending') {
          await signOut();
          navigate('/partner-pending');
        } else {
          navigate('/partner/dashboard');
        }
      } else {
        navigate('/dashboard');
      }
    } catch (error: unknown) {
      console.error('Log in error:', error);
      const message = error instanceof Error ? error.message : t('common.auth.invalidCredentials', 'Invalid email or password');
      setError(message);
      toast.error(message);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 0);
    }
  };

  return (
    <AuthLayout
      title={t('common.site.signIn.title', 'Welcome back.')}
      subtitle={t('common.site.signIn.subtitle', 'Log in to pick up where you left off.')}
      mobileArt={<AuthMobileDeck scenes={SCENES} />}
      panel={{
        gradient: 'sunrise',
        art: <AuthDeckArt scenes={SCENES} />,
        eyebrow: t('common.site.auth.signInEyebrow', 'Welcome back'),
        headline: t('common.site.auth.signInHeadline', 'Your teams and projects are right where you left them.'),
      }}
      footer={
        <p>
          {t('common.site.signIn.noAccount', 'No account yet?')}{' '}
          <Link to="/signup" className={cn('site-link', tapAreaClass)}>
            {t('common.site.nav.signUp', 'Sign up')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-5">
          <Field id="email" label={t('common.auth.email', 'Email')}>
            <SiteInput
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus={autoFocusEmail}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby={error ? 'signin-error' : undefined}
            />
          </Field>
          <Field
            id="password"
            label={t('common.auth.password', 'Password')}
            aside={
              <Link to="/forgot-password" className={cn('site-link', tapAreaClass)}>
                {t('common.site.signIn.forgot', 'Forgot password?')}
              </Link>
            }
          >
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={error ? 'signin-error' : undefined}
            />
          </Field>
        </div>

        <div id="signin-error" role="alert">
          {error && (
            <p className="mt-5 flex items-start gap-2 rounded-field bg-site-danger/10 px-3.5 py-3 text-sm text-site-danger">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{error}</span>
            </p>
          )}
        </div>

        <PillButton type="submit" size="lg" loading={isLoading} className="mt-8 w-full">
          {t('common.site.signIn.submit', 'Log in')}
        </PillButton>
      </form>
    </AuthLayout>
  );
};

export default SignIn;
