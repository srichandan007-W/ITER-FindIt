import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search by item name, brand, color, or location...',
  id = 'item-search',
}: SearchBarProps) {
  return (
    <div className="relative flex-1">
      <label htmlFor={id} className="sr-only">
        Search lost and found items
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66717D]"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white pl-10 pr-9 text-sm text-[#17212B] placeholder:text-[#86919B] transition-colors focus:border-[#2457A7] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search query"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#66717D] hover:bg-[#F0F3F5] hover:text-[#17212B]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
