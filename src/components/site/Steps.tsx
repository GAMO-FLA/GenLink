import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { PillButton } from './PillButton';
import { MonoLabel } from './primitives';

/*
 * Pieces for forms that ask a few questions at a time (sign-up, onboarding):
 *
 *   const { step, index, direction, goTo, goBack } = useStepParam(steps, 'first');
 *   <StepProgress current={index} total={steps.length} />
 *   <form onSubmit={next}>
 *     <StepTransition stepKey={step} direction={direction}>…fields of this step…</StepTransition>
 *     <StepNav onBack={…} nextLabel="Next" />
 *   </form>
 */

/** "Step 2 of 4", from a zero-based index. */
export function useStepLabel() {
  const { t } = useI18n();
  return React.useCallback(
    (index: number, total: number) =>
      t('common.site.auth.stepOf', 'Step {{current}} of {{total}}').replace('{{current}}', String(index + 1)).replace('{{total}}', String(total)),
    [t],
  );
}

interface StepProgressProps {
  /** Zero-based index of the current step. */
  current: number;
  total: number;
  /** Accessible name of the bar, e.g. "Sign-up progress". */
  label?: string;
  /** Show "Step 2 of 4" above the bar. */
  showCount?: boolean;
  /** One segment per step (default) or one continuous bar. */
  segmented?: boolean;
  className?: string;
}

/** Slim progress bar with an optional "Step 2 of 4" count above it. */
export function StepProgress({ current, total, label, showCount = true, segmented = true, className }: StepProgressProps) {
  const stepLabel = useStepLabel();
  const text = stepLabel(current, total);
  return (
    <div className={cn('w-full', className)}>
      {showCount && (
        <MonoLabel as="p" className="mb-2.5 tabular-nums" aria-hidden="true">
          {text}
        </MonoLabel>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={current + 1}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuetext={text}
        className={cn('flex h-1 w-full', segmented ? 'gap-1.5' : 'overflow-hidden rounded-full bg-site-hairline')}
      >
        {segmented ? (
          Array.from({ length: total }, (_, i) => (
            <span key={i} className="relative h-full flex-1 overflow-hidden rounded-full bg-site-hairline">
              <span
                className={cn(
                  'absolute inset-0 origin-left rounded-full bg-site-ink transition-transform duration-300 ease-out motion-reduce:transition-none',
                  i <= current ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </span>
          ))
        ) : (
          <span
            className="h-full w-full origin-left rounded-full bg-site-ink transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${(current + 1) / total})` }}
          />
        )}
      </div>
    </div>
  );
}

const slide: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 28 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.13, ease: [0.22, 1, 0.36, 1] } },
  exit: (direction: number) => ({ opacity: 0, x: direction * -28, transition: { duration: 0.1, ease: 'easeIn' } }),
};

// Fields that take focus when a step opens: a checked radio first, else the first field.
const FOCUS_TARGETS = '[data-step-focus], input[type="radio"]:checked, input:not([type="hidden"]):not([type="radio"]):not([tabindex="-1"]), select, textarea';

/** Moves focus into its content once it has mounted, when asked to. */
function FocusOnMount({ focus, className, children }: { focus: boolean; className?: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!focus) return;
    ref.current?.querySelector<HTMLElement>(FOCUS_TARGETS)?.focus({ preventScroll: true });
    // Only on mount: a new step is a new element.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface StepTransitionProps {
  /** Changes when the step changes. */
  stepKey: React.Key;
  /** 1 when moving forward, -1 when moving back. */
  direction: number;
  /** Move focus to the first field of each new step (not on first load). */
  autoFocus?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Slides one step out and the next in (about 230ms in all). Under reduced motion the steps swap at once. */
export function StepTransition({ stepKey, direction, autoFocus = false, className, children }: StepTransitionProps) {
  const reduced = useReducedMotion() ?? false;
  const firstKey = React.useRef(stepKey);
  const focus = autoFocus && stepKey !== firstKey.current;
  if (reduced) {
    return (
      <FocusOnMount key={stepKey} focus={focus} className={className}>
        {children}
      </FocusOnMount>
    );
  }
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div key={stepKey} custom={direction} variants={slide} initial="enter" animate="center" exit="exit" className={className}>
        <FocusOnMount focus={focus}>{children}</FocusOnMount>
      </motion.div>
    </AnimatePresence>
  );
}

interface StepNavProps {
  /** Omit on the first step: no Back button is shown. */
  onBack?: () => void;
  nextLabel: React.ReactNode;
  /** Arrow after the label; off for the final submit. */
  nextArrow?: boolean;
  loading?: boolean;
  /** On phones, keep the buttons pinned to the bottom of the screen while the page scrolls. */
  sticky?: boolean;
  className?: string;
}

/** Back and Next for a stepped form. Next is the form's submit button, so Enter in a field also moves on. */
export function StepNav({ onBack, nextLabel, nextArrow = true, loading = false, sticky = true, className }: StepNavProps) {
  const { t } = useI18n();
  const back = t('common.site.auth.back', 'Back');
  return (
    <div
      className={cn(
        'flex items-center gap-3',
        sticky &&
          'sticky bottom-0 z-10 -mx-4 bg-site-canvas px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:bg-transparent sm:p-0',
        // A soft fade above the pinned buttons, so fields scrolling under them do not end in a hard edge.
        sticky &&
          "before:pointer-events-none before:absolute before:inset-x-0 before:-top-5 before:h-5 before:bg-gradient-to-t before:from-site-canvas before:to-site-canvas/0 before:content-[''] sm:before:hidden",
        className,
      )}
    >
      {onBack && (
        <PillButton variant="outline" size="lg" onClick={onBack} disabled={loading} aria-label={back} className="w-12 shrink-0 px-0 sm:w-auto sm:px-6">
          <ArrowLeft aria-hidden="true" />
          <span className="hidden sm:inline">{back}</span>
        </PillButton>
      )}
      <PillButton type="submit" size="lg" loading={loading} className="min-w-0 flex-1">
        {nextLabel}
        {nextArrow && !loading && <ArrowRight aria-hidden="true" />}
      </PillButton>
    </div>
  );
}

/**
 * The current step, kept in the URL (?step=…) so the browser's back button goes to the previous step instead of
 * leaving the page. Moving forward adds a history entry; `goBack` pops it, or replaces the entry when the page was
 * opened on a later step. The form's values live in the page's state, which a step change keeps.
 */
export function useStepParam<T extends string>(steps: readonly T[], initial: T, param = 'step') {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const raw = params.get(param) as T | null;
  const step: T = raw && steps.includes(raw) ? raw : steps.includes(initial) ? initial : steps[0];
  const index = steps.indexOf(step);

  // Direction of the last change, worked out during render so the transition gets it with the new step.
  const [prevIndex, setPrevIndex] = React.useState(index);
  const [direction, setDirection] = React.useState(1);
  if (prevIndex !== index) {
    setPrevIndex(index);
    setDirection(index > prevIndex ? 1 : -1);
  }

  const pushed = !!(location.state as { stepPushed?: boolean } | null)?.stepPushed;
  const goTo = React.useCallback(
    (next: T, { replace = false }: { replace?: boolean } = {}) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          p.set(param, next);
          return p;
        },
        { replace, state: replace ? location.state : { stepPushed: true } },
      );
    },
    [setParams, param, location.state],
  );
  const goBack = React.useCallback(() => {
    if (index <= 0) return;
    if (pushed) navigate(-1);
    else goTo(steps[index - 1], { replace: true });
  }, [index, pushed, navigate, goTo, steps]);

  return { step, index, direction, goTo, goBack };
}
