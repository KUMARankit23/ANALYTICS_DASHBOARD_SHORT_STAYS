import React, { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import type { DateRange } from '../../hooks/useDateFilter';

interface DateFilterProps {
  dateRange: DateRange;
  onDateRangeChange: (from: string | null, to: string | null) => void;
  onClear: () => void;
}

export const DateFilter: React.FC<DateFilterProps> = ({
  dateRange,
  onDateRangeChange,
  onClear
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localFrom, setLocalFrom] = useState(dateRange.fromDate || '');
  const [localTo, setLocalTo] = useState(dateRange.toDate || '');

  const handleApply = () => {
    onDateRangeChange(localFrom || null, localTo || null);
    setIsOpen(false);
  };

  const handleClear = () => {
    setLocalFrom('');
    setLocalTo('');
    onClear();
    setIsOpen(false);
  };

  const isFiltered = !!(dateRange.fromDate || dateRange.toDate);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-all ${
          isFiltered
            ? 'border-brand bg-brand-subtle text-brand'
            : 'border-line hover:border-brand/50'
        }`}
        aria-label="Open date filter"
      >
        <Calendar size={16} />
        {isFiltered ? (
          <span>
            {dateRange.fromDate && dateRange.toDate
              ? `${dateRange.fromDate} to ${dateRange.toDate}`
              : dateRange.fromDate
                ? `From ${dateRange.fromDate}`
                : `To ${dateRange.toDate}`}
          </span>
        ) : (
          <span>Date range</span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-line bg-surface-panel p-4 shadow-xl">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-ink-primary mb-1">
                  From date
                </label>
                <input
                  type="date"
                  value={localFrom}
                  onChange={(e) => setLocalFrom(e.target.value)}
                  className="w-full rounded-md border border-line bg-surface-1 px-3 py-2 text-sm focus-visible:outline focus-visible:ring-2 focus-visible:ring-brand"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-primary mb-1">
                  To date
                </label>
                <input
                  type="date"
                  value={localTo}
                  onChange={(e) => setLocalTo(e.target.value)}
                  className="w-full rounded-md border border-line bg-surface-1 px-3 py-2 text-sm focus-visible:outline focus-visible:ring-2 focus-visible:ring-brand"
                />
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleApply}
                className="flex-1 rounded-md bg-brand px-3 py-2 text-sm font-medium text-brand-text hover:bg-brand/90"
              >
                Apply
              </button>
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex items-center justify-center gap-1 rounded-md border border-line px-3 py-2 text-sm font-medium hover:bg-surface-hover"
                  aria-label="Clear date filter"
                >
                  <X size={14} />
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-md border border-line px-3 py-2 text-sm font-medium hover:bg-surface-hover"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
