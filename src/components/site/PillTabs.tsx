import * as React from 'react';
import { cn } from '@/lib/utils';

export interface PillTab {
  value: string;
  label: React.ReactNode;
  /** Optional id of the panel this tab controls. */
  controls?: string;
}

interface PillTabsProps {
  tabs: PillTab[];
  value: string;
  onChange: (value: string) => void;
  /** Accessible name for the tab list. */
  label: string;
  className?: string;
}

/** Row of pill tabs with arrow-key navigation. Scrolls sideways instead of wrapping on narrow screens. */
export function PillTabs({ tabs, value, onChange, label, className }: PillTabsProps) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    refs.current[next]?.focus();
    onChange(tabs[next].value);
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('-mx-1 flex max-w-full gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}
    >
      {tabs.map((tab, index) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={tab.controls}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors duration-150 [&_svg]:size-4',
              selected
                ? 'border-site-ink bg-site-ink text-site-canvas'
                : 'border-site-hairline bg-site-card text-site-body hover:border-site-ink/30 hover:text-site-ink',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
