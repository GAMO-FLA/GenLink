import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AlertCircle, Check, ClipboardList, Medal, Trophy, Users } from 'lucide-react';
import { signUp, SignUpCredentials } from '@/services/auth';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import {
  AuthLayout,
  AuthSceneArt,
  Field,
  PasswordInput,
  PillButton,
  SiteInput,
  fieldDescribedBy,
  SiteSelect,
  WideScene,
} from '@/components/site';

type FieldName = 'email' | 'password' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;
// Focus order follows the order of the fields on the page.
const FIELD_ORDER: FieldName[] = ['email', 'password', 'confirmPassword'];

const SignUp = () => {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  // /signup?type=partner preselects the organization role (used by the /organizers page)
  const initialUserType = searchParams.get('type') === 'partner' ? 'partner' : 'participant';
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: initialUserType,
    organization: '',
    organizationType: 'Company',
    position: '',
  });

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const validatePassword = (password: string): boolean => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password.length < minLength) {
      toast.error(t('common.auth.passwordMinLengthError', 'Password must be at least 8 characters long'));
      return false;
    }
    if (!hasUpperCase || !hasLowerCase) {
      toast.error(t('common.auth.passwordUpperLowerError', 'Password must contain both uppercase and lowercase letters'));
      return false;
    }
    if (!hasNumbers) {
      toast.error(t('common.auth.passwordNumberError', 'Password must contain at least one number'));
      return false;
    }
    if (!hasSpecialChar) {
      toast.error(t('common.auth.passwordSpecialError', 'Password must contain at least one special character'));
      return false;
    }
    return true;
  };

  const validateForm = () => {
    if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
      throw new Error(t('common.auth.allFieldsRequired', 'All fields are required'));
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error(t('common.forms.passwordsDoNotMatch', 'Passwords do not match'));
      return false;
    }
    if (!validatePassword(formData.password)) {
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      throw new Error(t('common.forms.invalidEmail', 'Please enter a valid email address'));
    }
    if (formData.userType === 'partner') {
      if (!formData.organization || !formData.position) {
        throw new Error(t('common.auth.partnerOrgRequired', 'Organization and position are required for partners'));
      }
    }
    return true;
  };

  // Display only: the same checks validatePassword runs, shown as a hint list under the field.
  const passwordRules = [
    {
      id: 'length',
      met: formData.password.length >= 8,
      label: t('common.site.signup.ruleLength', '8 or more characters'),
      message: t('common.auth.passwordMinLengthError', 'Password must be at least 8 characters long'),
    },
    {
      id: 'case',
      met: /[A-Z]/.test(formData.password) && /[a-z]/.test(formData.password),
      label: t('common.site.signup.ruleCase', 'Upper and lower case'),
      message: t('common.auth.passwordUpperLowerError', 'Password must contain both uppercase and lowercase letters'),
    },
    {
      id: 'number',
      met: /\d/.test(formData.password),
      label: t('common.site.signup.ruleNumber', 'A number'),
      message: t('common.auth.passwordNumberError', 'Password must contain at least one number'),
    },
    {
      id: 'symbol',
      met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
      label: t('common.site.signup.ruleSymbol', 'A symbol, like ! or #'),
      message: t('common.auth.passwordSpecialError', 'Password must contain at least one special character'),
    },
  ];

  // Display only: mirrors validateForm so its messages can also sit beside the field they are about.
  const getFieldErrors = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = t('common.forms.passwordsDoNotMatch', 'Passwords do not match');
    }
    const failedRule = passwordRules.find((rule) => !rule.met);
    if (failedRule) {
      errors.password = failedRule.message;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = t('common.forms.invalidEmail', 'Please enter a valid email address');
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    const invalid = getFieldErrors();
    setFieldErrors(invalid);

    try {
      // Stop here when a check fails; validateForm has already shown the reason.
      if (!validateForm()) {
        const firstInvalid = FIELD_ORDER.find((name) => invalid[name]);
        if (firstInvalid) {
          document.getElementById(firstInvalid)?.focus();
        }
        return;
      }

      const credentials: SignUpCredentials = {
        email: formData.email.trim(),
        password: formData.password,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        userType: formData.userType as 'participant' | 'partner',
        ...(formData.userType === 'partner' && {
          organization: formData.organization.trim(),
          organizationType: formData.organizationType,
          position: formData.position.trim()
        })
      };

      const user = await signUp(credentials);

      if (!user) {
        throw new Error('Sign up failed - no user returned');
      }

      toast.success(t('common.auth.signUpSuccess', 'Account created successfully!'));

      // Add delay before navigation
      setTimeout(() => {
        // All users go to email verification first
        navigate('/email-verification');
      }, 100);

    } catch (error) {
      console.error('Sign up error:', error);
      const err = error as Error;
      toast.error(err.message || t('common.auth.signUpFailed', 'Failed to create account. Please try again.'));
      setError(err.message);
      const firstInvalid = FIELD_ORDER.find((name) => invalid[name]);
      if (firstInvalid) {
        document.getElementById(firstInvalid)?.focus();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    // Display only: a field's inline message goes away once it is edited.
    if (fieldErrors[e.target.name as FieldName]) {
      setFieldErrors(prev => ({ ...prev, [e.target.name]: undefined }));
    }
  };

  const userTypes = [
    {
      value: 'participant',
      title: t('common.site.signup.participantTitle', 'Join challenges'),
      description: t('common.site.signup.participantDescription', 'Enter challenges and submit your work.'),
      scene: 'builder' as const,
      gradient: 'ocean' as const,
    },
    {
      value: 'partner',
      title: t('common.site.signup.partnerTitle', 'Run challenges'),
      description: t('common.site.signup.partnerDescription', 'Host challenges for your organization.'),
      scene: 'podium' as const,
      gradient: 'sunrise' as const,
    },
  ];

  const isPartner = formData.userType === 'partner';
  // The form-level message is hidden when the same sentence already sits beside a field.
  const showFormError = !!error && !Object.values(fieldErrors).includes(error);

  return (
    <AuthLayout
      wide
      title={t('common.site.signup.title', 'Create your account.')}
      subtitle={t('common.site.signup.subtitle', 'Join challenges or run your own.')}
      panel={
        isPartner
          ? {
              gradient: 'meadow',
              art: <AuthSceneArt scenes={['farming', 'logistics', 'water']} />,
              eyebrow: t('common.site.auth.runEyebrow', 'For organizations'),
              headline: t('common.site.auth.runHeadline', 'Post a challenge. Meet the people who can solve it.'),
              points: [
                { icon: ClipboardList, text: t('common.site.auth.runPointBrief', 'Set the brief, the dates and the prizes') },
                { icon: Medal, text: t('common.site.auth.runPointJudge', 'Review the work and pick the winners') },
              ],
            }
          : {
              gradient: 'blossom',
              art: <AuthSceneArt scenes={['education', 'mobileMoney', 'energy']} />,
              eyebrow: t('common.site.auth.joinEyebrow', 'For builders'),
              headline: t('common.site.auth.joinHeadline', 'Solve real problems. Build a portfolio that proves it.'),
              points: [
                { icon: Users, text: t('common.site.auth.showcaseTeam', 'Form a team or go solo') },
                { icon: Trophy, text: t('common.site.auth.showcasePrize', 'Submit, get judged, get rewarded') },
              ],
            }
      }
      footer={
        <p>
          {t('common.auth.alreadyHaveAccount', 'Already have an account?')}{' '}
          <Link to="/signin" className="site-link">
            {t('common.site.signIn.submit', 'Log in')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Role */}
        <div>
          <p id="userType-label" className="text-sm font-medium text-site-ink">
            {t('common.auth.chooseIntent', 'I want to')}
          </p>
          <div role="radiogroup" aria-labelledby="userType-label" className="mt-2 grid grid-cols-2 gap-3">
            {userTypes.map((type) => {
              const selected = formData.userType === type.value;
              return (
                <label key={type.value} className="relative flex cursor-pointer flex-col p-2 pb-4">
                  <input
                    type="radio"
                    name="userType"
                    id={type.value}
                    value={type.value}
                    checked={selected}
                    onChange={() => setFormData(prev => ({ ...prev, userType: type.value }))}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-0 rounded-[16px] border bg-site-card transition-[border-color,box-shadow] duration-150',
                      'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-site-ink',
                      selected ? 'border-site-ink ring-1 ring-inset ring-site-ink' : 'border-site-hairline hover:border-site-ink/30',
                    )}
                  />
                  <WideScene scene={type.scene} gradient={type.gradient} className="aspect-[2/1] w-full rounded-[10px]" />
                  <span className="relative mt-3.5 flex items-start justify-between gap-2 px-2">
                    <span className="text-[15px] font-medium leading-5 text-site-ink">{type.title}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
                        selected ? 'border-site-ink bg-site-ink text-site-canvas' : 'border-site-ink/30 text-transparent',
                      )}
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  </span>
                  <span className="relative mt-1 px-2 text-sm leading-5 text-site-body">{type.description}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
            <Field id="firstName" label={t('common.site.signup.firstName', 'First name')}>
              <SiteInput
                id="firstName"
                name="firstName"
                type="text"
                autoComplete="given-name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </Field>
            <Field id="lastName" label={t('common.site.signup.lastName', 'Last name')}>
              <SiteInput
                id="lastName"
                name="lastName"
                type="text"
                autoComplete="family-name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </Field>
          </div>

          <Field id="email" label={t('common.auth.email', 'Email')} error={fieldErrors.email}>
            <SiteInput
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={formData.email}
              onChange={handleChange}
              required
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldDescribedBy('email', { error: fieldErrors.email })}
            />
          </Field>

          <Field id="password" label={t('common.auth.password', 'Password')} error={fieldErrors.password}>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              required
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? 'password-error password-rules' : 'password-rules'}
            />
            <ul id="password-rules" className="grid grid-cols-1 gap-x-4 gap-y-1.5 pt-1 min-[380px]:grid-cols-2">
              {passwordRules.map((rule) => (
                <li
                  key={rule.id}
                  className={cn('flex items-center gap-2 text-sm leading-5', rule.met ? 'text-site-ink' : 'text-site-body')}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
                      rule.met ? 'border-site-ink bg-site-ink text-site-canvas' : 'border-site-ink/30 text-transparent',
                    )}
                  >
                    <Check className="size-2.5" strokeWidth={3.5} />
                  </span>
                  {rule.label}
                  {rule.met && <span className="sr-only">{t('common.site.signup.ruleMet', '(met)')}</span>}
                </li>
              ))}
            </ul>
          </Field>

          <Field
            id="confirmPassword"
            label={t('common.site.signup.confirmPassword', 'Confirm password')}
            error={fieldErrors.confirmPassword}
          >
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              aria-invalid={!!fieldErrors.confirmPassword}
              aria-describedby={fieldDescribedBy('confirmPassword', { error: fieldErrors.confirmPassword })}
            />
          </Field>
        </div>

        {/* Organization fields */}
        {isPartner && (
          <div className="space-y-5 border-t border-site-hairline pt-8">
            <Field id="organization" label={t('common.auth.organization', 'Organization')}>
              <SiteInput
                id="organization"
                name="organization"
                type="text"
                autoComplete="organization"
                value={formData.organization}
                onChange={handleChange}
                required
              />
            </Field>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
              <Field id="organizationType" label={t('common.site.signup.organizationType', 'Organization type')}>
                <SiteSelect
                  id="organizationType"
                  name="organizationType"
                  value={formData.organizationType}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, organizationType: value }));
                  }}
                >
                  <option value="Company">{t('common.auth.orgTypeCompany', 'Company')}</option>
                  <option value="Startup">{t('common.auth.orgTypeStartup', 'Startup')}</option>
                  <option value="Non-Profit">{t('common.auth.orgTypeNonProfit', 'Non-Profit')}</option>
                  <option value="Government">{t('common.auth.orgTypeGovernment', 'Government')}</option>
                  <option value="Educational Institution">{t('common.auth.orgTypeEducational', 'Educational Institution')}</option>
                  <option value="Research Organization">{t('common.auth.orgTypeResearch', 'Research Organization')}</option>
                  <option value="Other">{t('common.auth.orgTypeOther', 'Other')}</option>
                </SiteSelect>
              </Field>

              <Field id="position" label={t('common.auth.position', 'Position')}>
                <SiteInput
                  id="position"
                  name="position"
                  type="text"
                  autoComplete="organization-title"
                  value={formData.position}
                  onChange={handleChange}
                  required
                />
              </Field>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {showFormError && (
            <p role="alert" className="flex items-start gap-2 rounded-field bg-site-danger/10 px-3.5 py-3 text-sm text-site-danger">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{error}</span>
            </p>
          )}

          <PillButton type="submit" size="lg" loading={isLoading} className="w-full">
            {isPartner
              ? t('common.site.signup.submitPartner', 'Submit application')
              : t('common.site.signup.submit', 'Create account')}
          </PillButton>
        </div>
      </form>
    </AuthLayout>
  );
};

export default SignUp;
