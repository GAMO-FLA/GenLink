import { SearchInput } from '@/components/site';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar = ({ value, onChange, placeholder = "Search...", className = "" }: SearchBarProps) => (
  <SearchInput value={value} onChange={onChange} placeholder={placeholder} className={className} />
);
