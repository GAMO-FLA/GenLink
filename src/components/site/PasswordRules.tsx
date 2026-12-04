import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';

export interface PasswordRule {
  id: 'length' | 'case' | 'number' | 'symbol';
  met: boolean;
  /** Short label for the live list under the field. */
  label: string;
  /** Full sentence shown when this rule stops the form. */
  message: string;
}

/**
 * The password rules for every place a password is chosen (sign-up, password reset):
 * 8 or more characters, upper and lower case, a number and a symbol.
 */
export function usePasswordRules(password: string): PasswordRule[] {
  const { t } = useI18n();
  return [
    {
      id: 'length',
      met: password.length >= 8,
      label: t('common.site.signup.ruleLength', '8 or more characters'),
      message: t('common.auth.passwordMinLengthError', 'Password must be at least 8 characters long'),
    },
    {
      id: 'case',
      met: /[A-Z]/.test(password) && /[a-z]/.test(password),
      label: t('common.site.signup.ruleCase', 'Upper and lower case'),
      message: t('common.auth.passwordUpperLowerError', 'Password must contain both uppercase and lowercase letters'),
    },
    {
      id: 'number',
      met: /\d/.test(password),
      label: t('common.site.signup.ruleNumber', 'A number'),
      message: t('common.auth.passwordNumberError', 'Password must contain at least one number'),
    },
    {
      id: 'symbol',
      met: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      label: t('common.site.signup.ruleSymbol', 'A symbol, like ! or #'),
      message: t('common.auth.passwordSpecialError', 'Password must contain at least one special character'),
    },
  ];
}

/** The rules as a live checklist under a password field. Point the input's aria-describedby at `id`. */
export function PasswordRuleList({ rules, id }: { rules: PasswordRule[]; id: string }) {
  const { t } = useI18n();
  return (
    <ul id={id} className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2.5">
      {rules.map((rule) => (
        <li key={rule.id} className={cn('flex items-center gap-2 text-[13px] leading-5 sm:text-sm', rule.met ? 'text-site-ink' : 'text-site-body')}>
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
  );
}
