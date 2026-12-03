// Small shared pieces of the browse and detail pages: one copy each, so the pages cannot drift apart.
import * as React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { SiteInput, siteInputClass } from './Field';
import { MonoLabel } from './primitives';
import { PillButton } from './PillButton';

export interface SiteSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Accessible name when no visible `Field` label points at the select. */
  label?: string;
  /** Called with the new value, alongside any `onChange`. */
  onValueChange?: (value: string) => void;
  /** Filter-row size: 15px text from `sm` up (16px on phones so iOS does not zoom). */
  compact?: boolean;
}

/** Native select in the site's field style. `className` goes on the wrapper. */
export const SiteSelect = React.forwardRef<HTMLSelectElement, SiteSelectProps>(
  ({ label, onValueChange, onChange, compact = false, className, children, ...props }, ref) => (
    <div className={cn('relative min-w-0', className)}>
      <select
        ref={ref}
        aria-label={label}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
        className={cn(siteInputClass, 'cursor-pointer appearance-none truncate pr-10', compact && 'sm:text-[15px]')}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-site-body" aria-hidden="true" />
    </div>
  ),
);
SiteSelect.displayName = 'SiteSelect';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name; falls back to the placeholder. */
  label?: string;
  placeholder?: string;
  className?: string;
}

/** Search field for browse pages, with its own clear button in place of the browser's. */
export function SearchInput({ value, onChange, label, placeholder, className }: SearchInputProps) {
  const { t } = useI18n();
  return (
    <div className={cn('relative', className)}>
      <SiteInput
        type="search"
        inputMode="search"
        autoComplete="off"
        enterKeyHint="search"
        icon={<Search />}
        aria-label={label ?? placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="truncate pr-11 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={t('common.site.community.clearSearch', 'Clear search')}
          className="absolute right-0.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-site-body transition-colors duration-150 hover:bg-site-ink/[0.06] hover:text-site-ink"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/** "Clear filters" control of a browse page's filter row. */
export function ClearFilters({ onClick, className, children }: { onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <PillButton variant="ghost" size="sm" className={cn('h-10 shrink-0', className)} onClick={onClick}>
      <X aria-hidden="true" />
      {children}
    </PillButton>
  );
}

/** Centred "Load more" pill under a grid or list. */
export function LoadMore({ loading, onClick, children }: { loading: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <div className="flex justify-center pt-10">
      <PillButton variant="outline" size="lg" loading={loading} onClick={onClick} className="min-w-[200px]">
        {children}
      </PillButton>
    </div>
  );
}

/** Back link that sits above a detail page's header panel. */
export function BackLink({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) {
  return (
    <PillButton asChild variant="ghost" size="sm" className={cn('-ml-3 mb-3 h-10', className)}>
      <Link to={to}>
        <ArrowLeft aria-hidden="true" />
        {children}
      </Link>
    </PillButton>
  );
}

interface FactProps {
  label: React.ReactNode;
  /** `lg` for a detail page's key facts, `sm` for the facts row at the foot of a card. */
  size?: 'lg' | 'sm';
  className?: string;
  children: React.ReactNode;
}

/** Mono label over a value. Use inside a `<dl>`. */
export function Fact({ label, size = 'lg', className, children }: FactProps) {
  if (size === 'sm') {
    return (
      <div className={cn('min-w-0 max-w-full', className)}>
        <MonoLabel as="dt" className="block text-[11px]">{label}</MonoLabel>
        <dd className="mt-1 truncate text-[15px] font-medium tabular-nums text-site-ink">{children}</dd>
      </div>
    );
  }
  return (
    <div className={cn('min-w-0 max-w-full', className)}>
      <MonoLabel as="dt" className="block">{label}</MonoLabel>
      <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

const AVATAR_SIZES = { xs: 'size-7 text-xs', sm: 'size-11 text-sm', lg: 'size-16 text-lg' } as const;

interface AvatarProps {
  name: string;
  photo?: string;
  size?: keyof typeof AVATAR_SIZES;
  className?: string;
}

/** Fixed-size round avatar; shows up to two initials when there is no photo. Decorative: put the name beside it. */
export function Avatar({ name, photo, size = 'sm', className }: AvatarProps) {
  const initials = String(name ?? '').split(/\s+/).filter(Boolean).map((n) => Array.from(n)[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-site-hairline bg-site-sunken font-semibold text-site-ink', AVATAR_SIZES[size], className)}>
      {photo ? <img src={photo} alt="" loading="lazy" className="size-full object-cover" /> : <span aria-hidden="true">{initials}</span>}
    </div>
  );
}

// Text on a gradient does not flip with the theme, so each cover carries its own ink colour.
const COVER_GRADIENTS = [
  { className: 'site-gradient-sunrise', ink: 'text-[#131619]' },
  { className: 'site-gradient-meadow', ink: 'text-[#131619]' },
  { className: 'site-gradient-ocean', ink: 'text-[#fff]' },
  { className: 'site-gradient-blossom', ink: 'text-[#131619]' },
  { className: 'site-gradient-dusk', ink: 'text-[#fff]' },
] as const;

/** Stand-in cover for an item without an image: one of the site gradients, always the same for a given id. */
export function coverFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return COVER_GRADIENTS[hash % COVER_GRADIENTS.length];
}
