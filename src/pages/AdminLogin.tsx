import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminSignIn } from '@/services/auth';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import { AuthDeckArt, AuthLayout, AuthMobileDeck, Field, PasswordInput, PillButton, SiteInput, tapAreaClass, type SceneKey } from '@/components/site';

// A still deck like sign-in's, with its own scene in front.
const SCENES: SceneKey[] = ['logistics', 'mobileMoney', 'farming'];

// Focus the first field on load only where it will not pop a keyboard over the page.
const autoFocusEmail = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

const AdminLogin = () => {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { user } = await AdminSignIn({ email, password });

      if (!user || user.userType !== 'admin') {
        throw new Error('Unauthorized access');
      }

      navigate('/admin/dashboard');
    } catch (error: unknown) {
      console.error('Admin log in error:', error);
      const message = error instanceof Error ? error.message : 'Invalid credentials';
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
      title={t('common.site.adminLogin.title', 'Admin log in.')}
      subtitle={t('common.site.adminLogin.subtitle', 'For platform administrators only.')}
      mobileArt={<AuthMobileDeck scenes={SCENES} />}
      panel={{
        gradient: 'dusk',
        art: <AuthDeckArt scenes={SCENES} />,
        eyebrow: t('common.site.adminLogin.showcaseEyebrow', 'Restricted area'),
        headline: t('common.site.adminLogin.showcaseHeadline', 'Only admin accounts get past this page.'),
      }}
      footer={
        <p>
          {t('common.site.adminLogin.notAdmin', 'Not an administrator?')}{' '}
          <Link to="/signin" className={cn('site-link', tapAreaClass)}>
            {t('common.site.adminLogin.back', 'Back to log in')}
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
              aria-describedby={error ? 'admin-login-error' : undefined}
            />
          </Field>
          <Field id="password" label={t('common.auth.password', 'Password')}>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={error ? 'admin-login-error' : undefined}
            />
          </Field>
        </div>

        <div id="admin-login-error" role="alert">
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

export default AdminLogin;
