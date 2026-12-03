import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Bell, Building2, Check, ClipboardList, KeyRound, MailCheck, Medal, ShieldCheck, Trophy, UserRound, Users } from 'lucide-react';
import { signUp, SignUpCredentials } from '@/services/auth';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import {
  AuthDeckArt,
  AuthLayout,
  AuthMobileDeck,
  Field,
  PasswordInput,
  SiteInput,
  fieldDescribedBy,
  SiteSelect,
  StepNav,
  StepProgress,
  StepTransition,
  tapAreaClass,
  WideScene,
  useStepLabel,
  useStepParam,
  type SceneKey,
} from '@/components/site';

type UserType = 'participant' | 'partner';
type StepId = 'role' | 'name' | 'organization' | 'email' | 'password';
type FieldName = 'firstName' | 'lastName' | 'organization' | 'position' | 'email' | 'password' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;

// One question at a time. Organizations also say who they are before choosing a password, so the password stays last.
const STEPS: Record<UserType, StepId[]> = {
  participant: ['role', 'name', 'email', 'password'],
  partner: ['role', 'name', 'organization', 'email', 'password'],
};
// Focus order follows the order of the fields on the page.
const FIELD_ORDER: FieldName[] = ['firstName', 'lastName', 'organization', 'position', 'email', 'password', 'confirmPassword'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The panel's deck shows a new scene in front at each step.
const DECK: Record<UserType, SceneKey[]> = {
  participant: ['education', 'mobileMoney', 'energy', 'health'],
  partner: ['farming', 'logistics', 'water', 'energy', 'health'],
};

const SignUp = () => {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  // /signup?type=partner preselects the organization role (used by the /organizers page)
  const initialUserType: UserType = searchParams.get('type') === 'partner' ? 'partner' : 'participant';
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: initialUserType as string,
    organization: '',
    organizationType: 'Company',
    position: '',
  });

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const userType: UserType = formData.userType === 'partner' ? 'partner' : 'participant';
  const isPartner = userType === 'partner';
  const steps = STEPS[userType];
  // Arriving from "Run challenges" elsewhere on the site, the role is already chosen: start at the name.
  const { step, index, direction, goTo, goBack } = useStepParam(steps, initialUserType === 'partner' ? 'name' : 'role');
  const isLastStep = index === steps.length - 1;
  const stepLabel = useStepLabel();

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

  // Final check before the account is created. Each step has already checked its own fields, so this normally passes.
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
    if (!EMAIL_RE.test(formData.email)) {
      throw new Error(t('common.forms.invalidEmail', 'Please enter a valid email address'));
    }
    if (formData.userType === 'partner') {
      if (!formData.organization || !formData.position) {
        throw new Error(t('common.auth.partnerOrgRequired', 'Organization and position are required for partners'));
      }
    }
    return true;
  };

  // The same checks validatePassword runs, shown as a live list under the field.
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

  /** Messages for the fields of one step; empty when the step is complete. */
  const getStepErrors = (id: StepId): FieldErrors => {
    const errors: FieldErrors = {};
    if (id === 'name') {
      if (!formData.firstName.trim()) errors.firstName = t('common.site.signup.firstNameRequired', 'Enter your first name');
      if (!formData.lastName.trim()) errors.lastName = t('common.site.signup.lastNameRequired', 'Enter your last name');
    }
    if (id === 'organization') {
      if (!formData.organization.trim()) errors.organization = t('common.site.signup.organizationRequired', 'Enter your organization');
      if (!formData.position.trim()) errors.position = t('common.site.signup.positionRequired', 'Enter your position');
    }
    if (id === 'email') {
      if (!formData.email.trim()) errors.email = t('common.site.signup.emailRequired', 'Enter your email');
      else if (!EMAIL_RE.test(formData.email.trim())) errors.email = t('common.forms.invalidEmail', 'Please enter a valid email address');
    }
    if (id === 'password') {
      const failedRule = passwordRules.find((rule) => !rule.met);
      if (failedRule) errors.password = failedRule.message;
      if (!formData.confirmPassword) errors.confirmPassword = t('common.site.signup.confirmRequired', 'Type your password again');
      else if (formData.password !== formData.confirmPassword) errors.confirmPassword = t('common.forms.passwordsDoNotMatch', 'Passwords do not match');
    }
    return errors;
  };

  const focusFirstInvalid = (errors: FieldErrors) => {
    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  };

  // Opened on a later step (a reload, a shared link, the forward button) with earlier answers missing: go back to the
  // first step that still needs them.
  useEffect(() => {
    const missing = steps.slice(0, index).find((id) => Object.keys(getStepErrors(id)).length > 0);
    if (missing) goTo(missing, { replace: true });
    // Only when the step changes; the answers themselves are checked on Next.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // A step change clears the messages of the step that was left.
  useEffect(() => {
    setFieldErrors({});
    setError(null);
  }, [step]);

  const createAccount = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Stop here when a check fails; validateForm has already shown the reason.
      if (!validateForm()) {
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
      // A problem with the email (already registered, not valid) is shown on the email step, next to the field.
      if (/email/i.test(err.message || '')) {
        goTo('email', { replace: true });
        setTimeout(() => {
          setFieldErrors({ email: err.message });
          document.getElementById('email')?.focus();
        }, 300);
      } else {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Next (and Enter in any field): check this step's fields, then move on, or create the account on the last step.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    const errors = getStepErrors(step);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      focusFirstInvalid(errors);
      return;
    }
    if (isLastStep) void createAccount();
    else goTo(steps[index + 1]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    // A field's message goes away once it is edited.
    if (fieldErrors[e.target.name as FieldName]) {
      setFieldErrors(prev => ({ ...prev, [e.target.name]: undefined }));
    }
  };

  // Tapping or clicking a role picks it and moves on; arrow keys only change the choice, and Next moves on.
  const advanceTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);
  const pickRole = (value: UserType, advance: boolean) => {
    setFormData(prev => ({ ...prev, userType: value }));
    if (!advance) return;
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => goTo('name'), 280);
  };

  const userTypes = [
    {
      value: 'participant' as const,
      title: t('common.site.signup.participantTitle', 'Join challenges'),
      description: t('common.site.signup.participantDescription', 'Enter challenges and submit your work.'),
      scene: 'builder' as const,
      gradient: 'ocean' as const,
    },
    {
      value: 'partner' as const,
      title: t('common.site.signup.partnerTitle', 'Run challenges'),
      description: t('common.site.signup.partnerDescription', 'Host challenges for your organization.'),
      scene: 'podium' as const,
      gradient: 'sunrise' as const,
    },
  ];

  // Heading for each step.
  const stepCopy: Record<StepId, { title: string; subtitle: string }> = {
    role: {
      title: t('common.site.signup.title', 'Create your account.'),
      subtitle: t('common.site.signup.subtitle', 'Join challenges or run your own.'),
    },
    name: {
      title: t('common.site.signup.nameTitle', 'Nice to meet you.'),
      subtitle: t('common.site.signup.nameSubtitle', 'What should we call you?'),
    },
    organization: {
      title: t('common.site.signup.organizationTitle', 'Your organization.'),
      subtitle: t('common.site.signup.organizationSubtitle', 'Tell us where you work.'),
    },
    email: {
      title: t('common.site.signup.emailTitle', 'Your email.'),
      subtitle: t('common.site.signup.emailSubtitle', 'We will send a link to confirm it.'),
    },
    password: {
      title: t('common.site.signup.passwordTitle', 'Set a password.'),
      subtitle: t('common.site.signup.passwordSubtitle', 'You will use it to log in.'),
    },
  };

  // Right-hand panel text for each step, for each role.
  type PanelCopy = { eyebrow: string; headline: string; points: { icon: LucideIcon; text: string }[] };
  const emailPanel = (second: { icon: LucideIcon; text: string }): PanelCopy => ({
    eyebrow: t('common.site.auth.emailEyebrow', 'Your email'),
    headline: t('common.site.auth.emailHeadline', 'We send one link to confirm it is you.'),
    points: [{ icon: MailCheck, text: t('common.site.auth.emailPointConfirm', 'Confirm it in one click') }, second],
  });
  const passwordPoint = { icon: KeyRound, text: t('common.site.auth.passwordPointUnique', 'Use one you do not use elsewhere') };
  const confirmPoint = { icon: MailCheck, text: t('common.site.auth.passwordPointConfirm', 'Then confirm your email') };
  const panelCopy: Record<UserType, Partial<Record<StepId, PanelCopy>>> = {
    participant: {
      role: {
        eyebrow: t('common.site.auth.joinEyebrow', 'For builders'),
        headline: t('common.site.auth.joinHeadline', 'Solve real problems. Build a portfolio that proves it.'),
        points: [
          { icon: Users, text: t('common.site.auth.showcaseTeam', 'Form a team or go solo') },
          { icon: Trophy, text: t('common.site.auth.showcasePrize', 'Submit, get judged, get rewarded') },
        ],
      },
      name: {
        eyebrow: t('common.site.auth.nameEyebrow', 'Your profile'),
        headline: t('common.site.auth.nameHeadline', 'Teams and judges will know you by this name.'),
        points: [
          { icon: UserRound, text: t('common.site.auth.namePointProfile', 'Shown on your profile and projects') },
          { icon: Users, text: t('common.site.auth.showcaseTeam', 'Form a team or go solo') },
        ],
      },
      email: emailPanel({ icon: Bell, text: t('common.site.auth.emailPointUpdates', 'Hear about results and deadlines') }),
      password: {
        eyebrow: t('common.site.auth.passwordEyebrow', 'Last step'),
        headline: t('common.site.auth.passwordHeadline', 'Set a password and your account is ready.'),
        points: [passwordPoint, confirmPoint],
      },
    },
    partner: {
      role: {
        eyebrow: t('common.site.auth.runEyebrow', 'For organizations'),
        headline: t('common.site.auth.runHeadline', 'Post a challenge. Meet the people who can solve it.'),
        points: [
          { icon: ClipboardList, text: t('common.site.auth.runPointBrief', 'Set the brief, the dates and the prizes') },
          { icon: Medal, text: t('common.site.auth.runPointJudge', 'Review the work and pick the winners') },
        ],
      },
      name: {
        eyebrow: t('common.site.auth.nameEyebrow', 'Your profile'),
        headline: t('common.site.auth.nameHeadlinePartner', 'Participants will see who runs the challenge.'),
        points: [
          { icon: ClipboardList, text: t('common.site.auth.runPointBrief', 'Set the brief, the dates and the prizes') },
          { icon: Medal, text: t('common.site.auth.runPointJudge', 'Review the work and pick the winners') },
        ],
      },
      organization: {
        eyebrow: t('common.site.auth.organizationEyebrow', 'Your organization'),
        headline: t('common.site.auth.organizationHeadline', 'Tell us who is behind the challenges.'),
        points: [
          { icon: Building2, text: t('common.site.auth.organizationPointShown', 'Shown on every challenge you post') },
          { icon: ShieldCheck, text: t('common.site.auth.organizationPointReview', 'We review each new organization') },
        ],
      },
      email: emailPanel({ icon: Bell, text: t('common.site.auth.emailPointPartner', 'Updates on your challenges') }),
      password: {
        eyebrow: t('common.site.auth.passwordEyebrow', 'Last step'),
        headline: t('common.site.auth.passwordHeadlinePartner', 'Set a password, then we review your application.'),
        points: [passwordPoint, confirmPoint],
      },
    },
  };
  const panelText = panelCopy[userType][step] ?? panelCopy[userType].role!;

  // The form-level message is hidden when the same sentence already sits beside a field.
  const showFormError = !!error && !Object.values(fieldErrors).includes(error);
  const label = stepLabel(index, steps.length);

  return (
    <AuthLayout
      wide
      title={stepCopy[step].title}
      subtitle={stepCopy[step].subtitle}
      stepKey={step}
      stepDirection={direction}
      progress={<StepProgress current={index} total={steps.length} label={t('common.site.signup.progressLabel', 'Sign-up progress')} />}
      mobileArt={<AuthMobileDeck key={userType} scenes={DECK[userType]} active={index} />}
      panel={{
        gradient: isPartner ? 'meadow' : 'blossom',
        art: <AuthDeckArt key={userType} scenes={DECK[userType]} active={index} />,
        contentKey: `${userType}-${step}`,
        ...panelText,
      }}
      footer={
        <p>
          {t('common.auth.alreadyHaveAccount', 'Already have an account?')}{' '}
          <Link to="/signin" className={cn('site-link', tapAreaClass)}>
            {t('common.site.signIn.submit', 'Log in')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* Announces the new step to screen readers when it changes. */}
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {label}: {stepCopy[step].title}
        </p>

        <StepTransition stepKey={step} direction={direction} autoFocus>
          {step === 'role' && (
            <div role="radiogroup" aria-label={t('common.auth.chooseIntent', 'I want to')} className="grid gap-3 sm:grid-cols-2">
                {userTypes.map((type) => {
                  const selected = formData.userType === type.value;
                  return (
                    <label
                      key={type.value}
                      onClick={(e) => pickRole(type.value, e.detail > 0)}
                      className="relative flex cursor-pointer items-center gap-3.5 p-2.5 pr-4 sm:flex-col sm:items-stretch sm:gap-0 sm:p-2 sm:pb-4"
                    >
                      <input
                        type="radio"
                        name="userType"
                        id={type.value}
                        value={type.value}
                        checked={selected}
                        onChange={() => pickRole(type.value, false)}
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
                      <WideScene
                        scene={type.scene}
                        gradient={type.gradient}
                        className="aspect-[4/3] w-[84px] shrink-0 rounded-[10px] sm:aspect-[2/1] sm:w-full"
                      />
                      <span className="relative min-w-0 flex-1 sm:mt-3.5 sm:px-2">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-[16px] font-medium leading-6 text-site-ink sm:text-[15px] sm:leading-5">{type.title}</span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 sm:mt-0',
                              selected ? 'border-site-ink bg-site-ink text-site-canvas' : 'border-site-ink/30 text-transparent',
                            )}
                          >
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                        </span>
                        <span className="mt-0.5 block text-sm leading-5 text-site-body sm:mt-1">{type.description}</span>
                      </span>
                    </label>
                  );
                })}
            </div>
          )}

          {step === 'name' && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
              <Field id="firstName" label={t('common.site.signup.firstName', 'First name')} error={fieldErrors.firstName}>
                <SiteInput
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  aria-invalid={!!fieldErrors.firstName}
                  aria-describedby={fieldDescribedBy('firstName', { error: fieldErrors.firstName })}
                />
              </Field>
              <Field id="lastName" label={t('common.site.signup.lastName', 'Last name')} error={fieldErrors.lastName}>
                <SiteInput
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  aria-invalid={!!fieldErrors.lastName}
                  aria-describedby={fieldDescribedBy('lastName', { error: fieldErrors.lastName })}
                />
              </Field>
            </div>
          )}

          {step === 'organization' && (
            <div className="space-y-5">
              <Field id="organization" label={t('common.auth.organization', 'Organization')} error={fieldErrors.organization}>
                <SiteInput
                  id="organization"
                  name="organization"
                  type="text"
                  autoComplete="organization"
                  enterKeyHint="next"
                  value={formData.organization}
                  onChange={handleChange}
                  required
                  aria-invalid={!!fieldErrors.organization}
                  aria-describedby={fieldDescribedBy('organization', { error: fieldErrors.organization })}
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

                <Field id="position" label={t('common.auth.position', 'Position')} error={fieldErrors.position}>
                  <SiteInput
                    id="position"
                    name="position"
                    type="text"
                    autoComplete="organization-title"
                    enterKeyHint="next"
                    value={formData.position}
                    onChange={handleChange}
                    required
                    aria-invalid={!!fieldErrors.position}
                    aria-describedby={fieldDescribedBy('position', { error: fieldErrors.position })}
                  />
                </Field>
              </div>
            </div>
          )}

          {step === 'email' && (
            <Field id="email" label={t('common.auth.email', 'Email')} error={fieldErrors.email}>
              <SiteInput
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                enterKeyHint="next"
                spellCheck={false}
                value={formData.email}
                onChange={handleChange}
                required
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldDescribedBy('email', { error: fieldErrors.email })}
              />
            </Field>
          )}

          {step === 'password' && (
            <div className="space-y-5">
              {/* Lets password managers save the new password under the email given on the step before. */}
              <input type="email" name="username" autoComplete="username" value={formData.email} readOnly hidden />
              <Field id="password" label={t('common.auth.password', 'Password')} error={fieldErrors.password}>
                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="new-password"
                  enterKeyHint="next"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? 'password-error password-rules' : 'password-rules'}
                />
                <ul id="password-rules" className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2.5">
                  {passwordRules.map((rule) => (
                    <li
                      key={rule.id}
                      className={cn('flex items-center gap-2 text-[13px] leading-5 sm:text-sm', rule.met ? 'text-site-ink' : 'text-site-body')}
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
                  enterKeyHint="done"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  aria-invalid={!!fieldErrors.confirmPassword}
                  aria-describedby={fieldDescribedBy('confirmPassword', { error: fieldErrors.confirmPassword })}
                />
              </Field>
            </div>
          )}
        </StepTransition>

        {showFormError && (
          <p role="alert" className="mt-5 flex items-start gap-2 rounded-field bg-site-danger/10 px-3.5 py-3 text-sm text-site-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{error}</span>
          </p>
        )}

        <StepNav
          className="mt-6 sm:mt-8"
          onBack={index > 0 ? goBack : undefined}
          loading={isLoading}
          nextArrow={!isLastStep}
          nextLabel={
            !isLastStep
              ? t('common.site.auth.next', 'Next')
              : isPartner
                ? t('common.site.signup.submitPartner', 'Submit application')
                : t('common.site.signup.submit', 'Create account')
          }
        />
      </form>
    </AuthLayout>
  );
};

export default SignUp;
