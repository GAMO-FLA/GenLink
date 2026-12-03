// Shared presentational pieces for the three community tabs.
import * as React from 'react';
import { ChevronDown, LayoutGrid, List } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { MonoLabel, PillButton, Shimmer, siteInputClass } from '@/components/site';

export type BrowseView = 'grid' | 'list';

/** Link that covers its whole card or row; other links inside sit above it with `relative z-10`. */
const cover =
  'after:absolute after:inset-0 after:content-[""] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-site-ink';
export const coverLink = `${cover} after:rounded-card`;
export const rowLink = `${cover} after:rounded-field`;

/**
 * The detail pages used to open with a full page load, which starts at the top. Router links keep
 * the scroll position, so a plain click resets it; modified clicks (new tab) are left alone.
 */
export const startAtTop = (event: React.MouseEvent) => {
  if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    window.scrollTo(0, 0);
  }
};

/** Card that hosts a cover link. */
export const cardClass = 'group relative flex h-full flex-col p-6';

/** Hairline row that hosts a cover link. */
export const rowClass =
  'group relative flex min-h-[72px] items-center gap-4 rounded-field px-3 py-4 transition-colors duration-150 hover:bg-site-ink/[0.04] sm:px-4';

/** Wrapper for a list of rows. */
export const rowListClass = 'divide-y divide-site-hairline border-y border-site-hairline';

interface FilterSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
}

/** Compact native select: the browser's own picker on phones, a labelled control everywhere. */
export function FilterSelect({ label, value, onValueChange, className, children, ...props }: FilterSelectProps) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(siteInputClass, 'cursor-pointer appearance-none truncate pr-9 sm:text-sm')}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-site-body" aria-hidden="true" />
    </div>
  );
}

/** Grid or list, as a two-button segmented control. */
export function ViewSwitch({ view, onChange }: { view: BrowseView; onChange: (view: BrowseView) => void }) {
  const { t } = useI18n();
  const options = [
    { value: 'grid' as const, label: t('common.site.community.viewGrid', 'Grid view'), icon: <LayoutGrid aria-hidden="true" /> },
    { value: 'list' as const, label: t('common.site.community.viewList', 'List view'), icon: <List aria-hidden="true" /> },
  ];
  return (
    <div role="group" aria-label={t('common.site.community.viewLabel', 'Layout')} className="inline-flex shrink-0 rounded-full border border-site-hairline bg-site-card p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={view === option.value}
          aria-label={option.label}
          onClick={() => onChange(option.value)}
          className={cn(
            'inline-flex size-10 items-center justify-center rounded-full transition-colors duration-150 [&_svg]:size-4',
            view === option.value ? 'bg-site-ink text-site-canvas' : 'text-site-body hover:text-site-ink',
          )}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}

interface ControlsRowProps {
  search: React.ReactNode;
  filters: React.ReactNode;
  /** Loaded item count; null while the first page loads or after a failed load. */
  count: number | null;
  hasMore: boolean;
  one: string;
  many: string;
  view: BrowseView;
  onViewChange: (view: BrowseView) => void;
}

/** Search, filters, result count and view switch, in one row from `lg` up. */
export function ControlsRow({ search, filters, count, hasMore, one, many, view, onViewChange }: ControlsRowProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="w-full lg:w-80 lg:shrink-0">{search}</div>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:[&>div]:w-44">{filters}</div>
      <div className="flex items-center justify-between gap-4 lg:ml-auto">
        <MonoLabel className="tabular-nums" aria-live="polite">
          {count === null ? ' ' : `${count}${hasMore ? '+' : ''} ${count === 1 && !hasMore ? one : many}`}
        </MonoLabel>
        <ViewSwitch view={view} onChange={onViewChange} />
      </div>
    </div>
  );
}

/** "Load more" pill shared by the tabs. */
export function LoadMore({ loading, onClick, children }: { loading: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <div className="flex justify-center pt-10">
      <PillButton variant="outline" size="lg" loading={loading} onClick={onClick} className="min-w-[200px]">
        {children}
      </PillButton>
    </div>
  );
}

/** Loading rows with the same outline as the list view. */
export function RowSkeletons({ count = 8, square = false }: { count?: number; square?: boolean }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-label={t('common.site.states.loading', 'Loading')} className={rowListClass}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex min-h-[72px] items-center gap-4 px-3 py-4 sm:px-4">
          <Shimmer className={cn('size-11 shrink-0', square ? 'rounded-field' : 'rounded-full')} />
          <div className="min-w-0 flex-1 space-y-2">
            <Shimmer className="h-4 w-2/5" />
            <Shimmer className="h-3 w-3/5" />
          </div>
          <Shimmer className="h-4 w-14 shrink-0" />
        </div>
      ))}
    </div>
  );
}

const AVATAR_SIZES = { sm: 'size-11 text-sm', lg: 'size-16 text-lg' } as const;

/** Fixed-size round avatar with an initials fallback. */
export function Avatar({ name, photo, size = 'sm', className }: { name: string; photo?: string; size?: keyof typeof AVATAR_SIZES; className?: string }) {
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-site-hairline bg-site-sunken font-semibold text-site-ink', AVATAR_SIZES[size], className)}>
      {photo ? <img src={photo} alt="" loading="lazy" className="size-full object-cover" /> : <span aria-hidden="true">{initials}</span>}
    </div>
  );
}
