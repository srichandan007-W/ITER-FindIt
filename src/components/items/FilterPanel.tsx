import { RotateCcw } from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  ITEM_CATEGORIES,
  ItemFilters,
} from '../../types';

interface FilterPanelProps {
  filters: ItemFilters;
  onChange: (patch: Partial<ItemFilters>) => void;
  onReset: () => void;
}

export function FilterPanel({ filters, onChange, onReset }: FilterPanelProps) {
  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.location !== 'all' ||
    filters.dateRange !== 'all' ||
    filters.type !== 'all' ||
    filters.query.trim().length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-sm font-semibold text-[#17212B]">Category</h2>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => onChange({ category: 'all' })}
            className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
              filters.category === 'all'
                ? 'bg-[#EDF2FA] font-medium text-[#2457A7]'
                : 'text-[#525E69] hover:bg-[#EFF2F4] hover:text-[#17212B]'
            }`}
          >
            <span>All Categories</span>
          </button>
          {ITEM_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onChange({ category })}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                filters.category === category
                  ? 'bg-[#EDF2FA] font-medium text-[#2457A7]'
                  : 'text-[#525E69] hover:bg-[#EFF2F4] hover:text-[#17212B]'
              }`}
            >
              <span>{category}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[#DCE2E6] pt-5">
        <label htmlFor="filter-location" className="block font-display text-sm font-semibold text-[#17212B]">
          Campus Location
        </label>
        <select
          id="filter-location"
          value={filters.location}
          onChange={(e) => onChange({ location: e.target.value as ItemFilters['location'] })}
          className="mt-2.5 h-10 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
        >
          <option value="all">All Locations</option>
          {CAMPUS_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="border-t border-[#DCE2E6] pt-5">
        <label htmlFor="filter-date" className="block font-display text-sm font-semibold text-[#17212B]">
          Time Range
        </label>
        <select
          id="filter-date"
          value={filters.dateRange}
          onChange={(e) => onChange({ dateRange: e.target.value as ItemFilters['dateRange'] })}
          className="mt-2.5 h-10 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
        >
          <option value="all">Any Date</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="border-t border-[#DCE2E6] pt-5">
        <label className="flex items-center gap-2.5 text-sm text-[#525E69] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(filters.includeReturned)}
            onChange={(e) => onChange({ includeReturned: e.target.checked })}
            className="h-4 w-4 rounded border-[#DCE2E6] accent-[#2457A7]"
          />
          <span>Include closed &amp; returned items</span>
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary w-full !py-2 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear All Filters</span>
        </button>
      )}
    </div>
  );
}
