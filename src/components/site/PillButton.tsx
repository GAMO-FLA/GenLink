import * as React from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const pillButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium select-none touch-manipulation ' +
    'transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 ' +
    'disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60 ' +
    '[&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-site-accent text-site-on-accent border border-transparent hover:bg-site-accent-hover',
        outline: 'bg-transparent text-site-ink border border-site-ink hover:bg-site-ink hover:text-site-canvas',
        white: 'bg-[#fff] text-[#131619] border border-transparent hover:bg-[#f0eeea]',
        ghost: 'bg-transparent text-site-ink border border-transparent hover:bg-site-ink/[0.06]',
        subtle: 'bg-site-sunken text-site-ink border border-site-hairline hover:border-site-ink/30',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-10 px-[18px] text-[15px]',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface PillButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof pillButtonVariants> {
  asChild?: boolean;
  /** Keeps the label, shows a spinner and blocks further presses. */
  loading?: boolean;
}

export const PillButton = React.forwardRef<HTMLButtonElement, PillButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, type, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(pillButtonVariants({ variant, size }), className)}
        aria-busy={loading || undefined}
        {...(asChild ? { 'aria-disabled': disabled || loading || undefined } : { disabled: disabled || loading, type: type ?? 'button' })}
        {...props}
      >
        {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
        <Slottable>{children}</Slottable>
      </Comp>
    );
  },
);
PillButton.displayName = 'PillButton';
