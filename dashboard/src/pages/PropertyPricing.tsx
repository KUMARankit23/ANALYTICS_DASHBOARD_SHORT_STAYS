import { useEffect, useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { PricingTable } from '../components/tables/PricingTable';
import { DataStateBadge } from '../components/ui/DataStateBadge';
import { DateFilter } from '../components/filters/DateFilter';
import { usePricingRecords } from '../hooks/usePricingRecords';
import { useDateFilter } from '../hooks/useDateFilter';
import { derivePricingComparison } from '../lib/metrics';
import type { OTA } from '../lib/metrics';
import { formatNumber } from '../lib/format';

interface PricingFilters {
  search: string;
  ota: 'all' | OTA;
  checkin: string;
  availability: 'all' | 'available' | 'sold_out' | 'unknown';
  pageSize: 25 | 50 | 100;
}

function readFiltersFromHash(): PricingFilters {
  const query = window.location.hash.split('?')[1] ?? '';
  const params = new URLSearchParams(query);
  const ota = params.get('ota');
  const availability = params.get('availability');
  const pageSize = Number(params.get('pageSize'));
  return {
    search: params.get('search') ?? '',
    ota: ota === 'housr' || ota === 'makemytrip' || ota === 'goibibo' ? ota : 'all',
    checkin: params.get('checkin') ?? '',
    availability: availability === 'available' || availability === 'sold_out' || availability === 'unknown'
      ? availability
      : 'all',
    pageSize: pageSize === 50 || pageSize === 100 ? pageSize : 25
  };
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? 'No data' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export const PropertyPricing: React.FC = () => {
  const { dateRange, updateDateRange, clearDateRange } = useDateFilter();
  const request = usePricingRecords();
  const [filters, setFilters] = useState<PricingFilters>(readFiltersFromHash);
  const [pageState, setPageState] = useState({ filterKey: '', page: 1 });
  const filterKey = JSON.stringify(filters);
  const page = pageState.filterKey === filterKey ? pageState.page : 1;
  const comparisons = useMemo(() => derivePricingComparison(request.data), [request.data]);

  // Apply date range filter
  const filteredByDate = useMemo(() => {
    if (!dateRange.fromDate && !dateRange.toDate) return comparisons;
    return comparisons.filter(row => {
      const rowDate = row.capturedAt?.split(' ')[0];
      if (!rowDate) return false;
      if (dateRange.fromDate && rowDate < dateRange.fromDate) return false;
      if (dateRange.toDate && rowDate > dateRange.toDate) return false;
      return true;
    });
  }, [comparisons, dateRange]);

  useEffect(() => {
    const syncFromHash = () => setFilters(readFiltersFromHash());
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (!window.location.hash.startsWith('#pricing')) return;
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.ota !== 'all') params.set('ota', filters.ota);
    if (filters.checkin) params.set('checkin', filters.checkin);
    if (filters.availability !== 'all') params.set('availability', filters.availability);
    params.set('pageSize', String(filters.pageSize));
    const query = params.toString();
    const nextHash = `#pricing${query ? `?${query}` : ''}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  }, [filters]);

  const filteredRows = useMemo(() => filteredByDate.filter(row => {
    const matchesSearch = `${row.property} ${row.city}`.toLowerCase().includes(filters.search.toLowerCase());
    const matchesOTA = filters.ota === 'all' || Boolean(row.records[filters.ota]);
    const matchesCheckin = !filters.checkin || row.checkin === filters.checkin;
    const matchesAvailability = filters.availability === 'all' || row.housrAvailability === filters.availability;
    return matchesSearch && matchesOTA && matchesCheckin && matchesAvailability;
  }), [filteredByDate, filters]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / filters.pageSize));
  const visibleRows = filteredRows.slice((page - 1) * filters.pageSize, page * filters.pageSize);

  const exportCSV = () => {
    const header = [
      'Property',
      'City',
      'Check-in',
      'Housr final',
      'MakeMyTrip final',
      'Goibibo final',
      'Lowest OTA',
      'Housr availability',
      'Capture timestamp'
    ];
    const rows = filteredRows.map(row => [
      row.property,
      row.city,
      row.checkin,
      row.records.housr?.final,
      row.records.makemytrip?.final,
      row.records.goibibo?.final,
      row.lowestOTA ? `${row.lowestOTA.site}: ${row.lowestOTA.price}` : null,
      row.housrAvailability,
      row.capturedAt
    ]);
    const csv = [header, ...rows].map(line => line.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'housr-pricing-filtered.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      {request.error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger-border/30 bg-semantic-danger-subtle p-4" role="alert">
          <div>
            <DataStateBadge state="UNAVAILABLE" />
            <p className="mt-2 text-sm text-danger-fg">Pricing observations could not be loaded.</p>
          </div>
          <button type="button" onClick={() => void request.retry()} className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink-primary focus-visible:outline">
            Retry
          </button>
        </div>
      )}

      <section className="rounded-lg border border-line bg-surface-1 p-4" aria-label="Pricing filters">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Filter observations</h2>
            <p className="mt-1 text-xs text-ink-secondary">
              {formatNumber(request.data.length)} returned observations; API response is capped at 1,000 records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <DateFilter 
              dateRange={dateRange}
              onDateRangeChange={updateDateRange}
              onClear={clearDateRange}
            />
            <DataStateBadge state={request.dataState} updatedAt={request.updatedAt} compact />
            <button
              type="button"
              onClick={exportCSV}
              disabled={filteredRows.length === 0}
              className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line px-3 text-sm font-medium text-ink-primary hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline"
            >
              <Download aria-hidden="true" size={16} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative block">
            <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Search property</span>
            <Search aria-hidden="true" size={16} className="absolute left-3 top-9 text-ink-muted" />
            <input
              aria-label="Search properties"
              type="search"
              value={filters.search}
              onChange={event => setFilters(current => ({ ...current, search: event.target.value }))}
              placeholder="Name or city"
              className="h-10 w-full rounded-md border border-line-control bg-surface-1 pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus-visible:outline"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] font-medium text-ink-secondary">OTA</span>
            <select
              aria-label="Filter by OTA"
              value={filters.ota}
              onChange={event => setFilters(current => ({ ...current, ota: event.target.value as PricingFilters['ota'] }))}
              className="h-10 w-full rounded-md border border-line-control bg-surface-1 px-3 text-sm text-ink-primary focus-visible:outline"
            >
              <option value="all">All OTAs</option>
              <option value="housr">Housr</option>
              <option value="makemytrip">MakeMyTrip</option>
              <option value="goibibo">Goibibo</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Check-in date</span>
            <input
              aria-label="Filter by check-in date"
              type="date"
              value={filters.checkin}
              onChange={event => setFilters(current => ({ ...current, checkin: event.target.value }))}
              className="h-10 w-full rounded-md border border-line bg-surface-1 px-3 text-sm text-ink-primary focus-visible:outline"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Housr availability</span>
            <select
              aria-label="Filter by availability"
              value={filters.availability}
              onChange={event => setFilters(current => ({ ...current, availability: event.target.value as PricingFilters['availability'] }))}
              className="h-10 w-full rounded-md border border-line bg-surface-1 px-3 text-sm text-ink-primary focus-visible:outline"
            >
              <option value="all">All statuses</option>
              <option value="available">Available</option>
              <option value="sold_out">Sold out</option>
              <option value="unknown">Unknown</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Rows per page</span>
            <select
              aria-label="Rows per page"
              value={filters.pageSize}
              onChange={event => setFilters(current => ({
                ...current,
                pageSize: Number(event.target.value) as PricingFilters['pageSize']
              }))}
              className="h-10 w-full rounded-md border border-line bg-surface-1 px-3 text-sm text-ink-primary focus-visible:outline"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
        </div>
      </section>

      {request.loading ? (
        <div className="rounded-lg border border-line bg-surface-1 p-8 text-sm text-ink-secondary" aria-busy="true">
          Loading pricing observations…
        </div>
      ) : (
        <>
          <PricingTable
            data={visibleRows}
            dataState={request.dataState}
            updatedAt={request.updatedAt}
          />
          {filteredRows.length === 0 && (
            <p className="rounded-lg border border-line bg-surface-1 p-6 text-center text-sm text-ink-secondary">
              No observations match these filters.
            </p>
          )}
          <nav aria-label="Pricing table pagination" className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm tabular-nums text-ink-secondary">
              Page {page} of {pageCount} · {formatNumber(filteredRows.length)} matching rows
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPageState({ filterKey, page: Math.max(1, page - 1) })}
                disabled={page <= 1}
                className="rounded-md border border-line px-3 py-2 text-sm text-ink-primary hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPageState({ filterKey, page: Math.min(pageCount, page + 1) })}
                disabled={page >= pageCount}
                className="rounded-md border border-line px-3 py-2 text-sm text-ink-primary hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline"
              >
                Next
              </button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
};


