import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, SearchX, Plus } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { ItemFilters } from '../types';
import { filterAndSortItems } from '../utils/matching';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchBar } from '../components/items/SearchBar';
import { FilterPanel } from '../components/items/FilterPanel';
import { ItemCard } from '../components/items/ItemCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Modal } from '../components/ui/Modal';

const DEFAULT_FILTERS: ItemFilters = {
  query: '',
  type: 'all',
  category: 'all',
  location: 'all',
  dateRange: 'all',
  sort: 'newest',
  includeReturned: false,
};

const PAGE_SIZE = 9;

export default function ExplorePage() {
  const { items } = useAppData();
  const [filters, setFilters] = useState<ItemFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const updateFilters = (patch: Partial<ItemFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const filteredItems = useMemo(() => filterAndSortItems(items, filters), [items, filters]);
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Campus Directory · Demo Data"
        title="Explore lost & found reports"
        description="Search campus listings by keyword, category, location, or date. Contact details remain hidden to protect student privacy."
        action={
          <>
            <Link to="/report/lost" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Report Lost</span>
            </Link>
            <Link to="/report/found" className="btn-secondary">
              <span>Report Found</span>
            </Link>
          </>
        }
      />

      {/* Search & Segmented Tabs */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <SearchBar
            value={filters.query}
            onChange={(query) => updateFilters({ query })}
          />
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="btn-secondary !h-11 !px-3.5 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Filter by report type"
            className="inline-flex items-center rounded-lg border border-[#DCE2E6] bg-[#EFF2F4] p-1"
          >
            {(['all', 'lost', 'found'] as const).map((tab) => {
              const label = tab === 'all' ? 'All Items' : tab === 'lost' ? 'Lost' : 'Found';
              const active = filters.type === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateFilters({ type: tab })}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-[#17212B] shadow-[0_1px_2px_rgba(23,33,43,0.06)]'
                      : 'text-[#525E69] hover:text-[#17212B]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <label htmlFor="sort-select" className="sr-only">
            Sort reports
          </label>
          <select
            id="sort-select"
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value as ItemFilters['sort'] })}
            className="h-10 rounded-lg border border-[#DCE2E6] bg-white px-3 text-xs font-medium text-[#17212B] focus:border-[#2457A7] focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Main layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 card-surface p-5">
            <FilterPanel
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-[#66717D]">
            <p>
              Showing{' '}
              <strong className="font-semibold text-[#17212B] tabular-nums">
                {filteredItems.length}
              </strong>{' '}
              {filteredItems.length === 1 ? 'report' : 'reports'}
            </p>
            {(filters.category !== 'all' ||
              filters.location !== 'all' ||
              filters.dateRange !== 'all' ||
              filters.query) && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#2457A7] hover:text-[#1B4383]"
              >
                Reset filters
              </button>
            )}
          </div>

          {visibleItems.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {visibleItems.map((item) => (
                  <ItemCard key={item.id} item={item} showStatusOverride />
                ))}
              </div>
              <Pagination
                page={safePage}
                totalPages={totalPages}
                onPageChange={(p) => {
                  setPage(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching reports found."
              description="Try widening your search keyword, clearing category or location filters, or posting a new report for the campus community."
              action={
                <>
                  <button type="button" onClick={resetFilters} className="btn-secondary">
                    Reset filters
                  </button>
                  <Link to="/report/lost" className="btn-primary">
                    Report an item
                  </Link>
                </>
              }
            />
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter reports"
        maxWidthClass="max-w-sm"
      >
        <FilterPanel
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
        />
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="btn-primary mt-6 w-full"
        >
          Apply Filters ({filteredItems.length})
        </button>
      </Modal>
    </div>
  );
}
