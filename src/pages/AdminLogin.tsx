import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminSignIn } from '@/services/auth';
import { toast } from 'sonner';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';
import { AuthLayout, Field, MonoLabel, PasswordInput, PillButton, SiteInput } from '@/components/site';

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
      console.error('Admin sign in error:', error);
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
      title={t('common.site.adminLogin.title', 'Admin sign in.')}
      subtitle={t('common.site.adminLogin.subtitle', 'For platform administrators only.')}
      footer={
        <p>
          {t('common.site.adminLogin.notAdmin', 'Not an administrator?')}{' '}
          <Link to="/signin" className="site-link">
            {t('common.site.adminLogin.back', 'Back to sign in')}
          </Link>
        </p>
      }
      showcase={
        <div className="w-full max-w-[432px] rounded-card bg-site-card p-8 shadow-site-lg">
          <span className="flex size-12 items-center justify-center rounded-full bg-site-sunken text-site-ink">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <MonoLabel as="p" className="mt-8">{t('common.site.adminLogin.showcaseEyebrow', 'Restricted area')}</MonoLabel>
          <p className="site-h4 mt-3">{t('common.site.adminLogin.showcaseHeadline', 'Only admin accounts get past this page.')}</p>
        </div>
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

        {/* Fixed-height slot so the button does not move when a message appears. */}
        <div className="flex min-h-[72px] items-center py-2">
          <div id="admin-login-error" role="alert" className="w-full">
            {error && (
              <p className="flex items-start gap-2 rounded-field bg-site-danger/10 px-3.5 py-2 text-sm text-site-danger">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{error}</span>
              </p>
            )}
          </div>
        </div>

        <PillButton type="submit" size="lg" loading={isLoading} className="w-full">
          {t('common.site.signIn.submit', 'Sign in')}
        </PillButton>
      </form>
    </AuthLayout>
  );
};

export default AdminLogin;
