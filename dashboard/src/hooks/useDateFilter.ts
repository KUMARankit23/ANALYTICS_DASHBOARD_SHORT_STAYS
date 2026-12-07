import { useEffect, useState } from 'react';

export interface DateRange {
  fromDate: string | null;
  toDate: string | null;
}

/**
 * Global date filter hook
 * Stores date range in URL hash for persistence across page navigation
 */
export function useDateFilter() {
  const [dateRange, setDateRange] = useState<DateRange>({ fromDate: null, toDate: null });

  // Read from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const fromDate = params.get('fromDate');
    const toDate = params.get('toDate');
    setDateRange({ fromDate, toDate });
  }, []);

  // Update URL when date range changes
  const updateDateRange = (from: string | null, to: string | null) => {
    setDateRange({ fromDate: from, toDate: to });

    // Update URL hash
    const hash = window.location.hash.split('?')[0];
    const params = new URLSearchParams();
    if (from) params.append('fromDate', from);
    if (to) params.append('toDate', to);
    
    const query = params.toString();
    window.location.hash = query ? `${hash}?${query}` : hash;
  };

  const clearDateRange = () => {
    updateDateRange(null, null);
  };

  return {
    dateRange,
    updateDateRange,
    clearDateRange,
    hasFilter: !!(dateRange.fromDate || dateRange.toDate)
  };
}
