import { Search, X } from 'lucide-react';
import { SiteInput } from '@/components/site';
import { useI18n } from '@/contexts/I18nContext';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar = ({ value, onChange, placeholder = "Search...", className = "" }: SearchBarProps) => {
  const { t } = useI18n();
  return (
    <div className={`relative ${className}`}>
      <SiteInput
        type="search"
        inputMode="search"
        autoComplete="off"
        enterKeyHint="search"
        icon={<Search />}
        aria-label={placeholder}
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
};
