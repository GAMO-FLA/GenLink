import * as React from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';

interface FieldProps {
  /** Must match the id of the control inside. */
  id: string;
  label: React.ReactNode;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  /** Shown at the right of the label row, e.g. a "Forgot password?" link. */
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Label above, control, then hint or error below. Pass `aria-describedby={fieldDescribedBy(id, …)}` to the control. */
export function Field({ id, label, error, hint, aside, className, children }: FieldProps) {
  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2', className)}>
      <label htmlFor={id} className="col-start-1 row-start-1 text-sm font-medium text-site-ink">
        {label}
      </label>
      <div className="col-span-2 row-start-2 min-w-0">{children}</div>
      {/* After the control in the document so Tab reaches the field first; placed in the label row by the grid. */}
      {aside && <div className="col-start-2 row-start-1 text-sm">{aside}</div>}
      {hint && !error && (
        <p id={`${id}-hint`} className="col-span-2 text-sm text-site-body">
          {hint}
        </p>
      )}
      <p id={`${id}-error`} role="alert" aria-live="polite" className={cn('col-span-2 flex items-start gap-1.5 text-sm text-site-danger', !error && 'sr-only')}>
        {error && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
        <span>{error}</span>
      </p>
    </div>
  );
}

/** Builds the aria-describedby value for a control inside a Field. */
export function fieldDescribedBy(id: string, { error, hint }: { error?: unknown; hint?: unknown }) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

/** Gives a small inline text link a hit area about 44px tall, without changing how it looks. */
export const tapAreaClass = "relative after:absolute after:-inset-x-2 after:-inset-y-3.5 after:content-['']";

/** A link or button inside running text whose own box is 44px tall; negative margins keep the lines where they were. */
export const inlineTapClass = '-my-2.5 inline-block py-2.5 leading-6';

export const siteInputClass =
  'block h-11 w-full rounded-field border border-site-hairline bg-site-card px-3.5 text-base text-site-ink ' +
  'placeholder:text-site-body/60 transition-[border-color,box-shadow] duration-150 ' +
  'hover:border-site-ink/30 focus-visible:border-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-ink/15 ' +
  'disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-site-danger';

export interface SiteInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Decorative icon inside the left edge. */
  icon?: React.ReactNode;
}

export const SiteInput = React.forwardRef<HTMLInputElement, SiteInputProps>(({ className, icon, ...props }, ref) => {
  if (!icon) return <input ref={ref} className={cn(siteInputClass, className)} {...props} />;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-site-body [&_svg]:size-4" aria-hidden="true">
        {icon}
      </span>
      <input ref={ref} className={cn(siteInputClass, 'pl-10', className)} {...props} />
    </div>
  );
});
SiteInput.displayName = 'SiteInput';

export const SiteTextarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(siteInputClass, 'h-auto min-h-[112px] py-3 leading-6', className)} {...props} />
  ),
);
SiteTextarea.displayName = 'SiteTextarea';

/** Password input with a show/hide toggle. */
export const PasswordInput = React.forwardRef<HTMLInputElement, Omit<SiteInputProps, 'type' | 'icon'>>(
  ({ className, ...props }, ref) => {
    const { t } = useI18n();
    const [visible, setVisible] = React.useState(false);
    return (
      <div className="relative">
        <input ref={ref} type={visible ? 'text' : 'password'} className={cn(siteInputClass, 'pr-12', className)} {...props} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? t('common.site.field.hidePassword', 'Hide password') : t('common.site.field.showPassword', 'Show password')}
          className="absolute right-0.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-site-body transition-colors hover:bg-site-ink/[0.06] hover:text-site-ink"
        >
          {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = 'PasswordInput';
