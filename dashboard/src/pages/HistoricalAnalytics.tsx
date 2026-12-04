import { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { TrendChart } from '../components/charts/TrendChart';
import { DataStateBadge } from '../components/ui/DataStateBadge';
import { usePricingRecords } from '../hooks/usePricingRecords';
import { deriveTrendData, availabilityOf } from '../lib/metrics';
import { formatCheckinDate, formatINR, formatTimestamp } from '../lib/format';
import type { PricingRecord } from '../types/pricing';

const otaLabels = {
  housr: 'Housr',
  makemytrip: 'MakeMyTrip',
  goibibo: 'Goibibo'
} as const;

function latestTen(records: PricingRecord[]) {
  return [...records]
    .sort((left, right) => Date.parse(right.capturedAt) - Date.parse(left.capturedAt))
    .slice(0, 10);
}

export const HistoricalAnalytics: React.FC = () => {
  const request = usePricingRecords();
  const [selectedProperty, setSelectedProperty] = useState('');
  const properties = useMemo(
    () => Array.from(new Map(
      request.data
        .filter(record => record.property.trim() && record.city.trim())
        .map(record => {
          const key = JSON.stringify([record.property, record.city]);
          return [key, { key, name: record.property, city: record.city }] as const;
        })
    ).values()),
    [request.data]
  );

  const activeProperty = properties.find(property => property.key === selectedProperty)
    ?? properties[0]
    ?? null;
  const trend = useMemo(
    () => deriveTrendData(request.data, activeProperty?.name ?? '', activeProperty?.city),
    [request.data, activeProperty]
  );
  const availabilityRecords = useMemo(
    () => latestTen(request.data.filter(record =>
      record.property === activeProperty?.name && record.city === activeProperty?.city
    )),
    [request.data, activeProperty]
  );

  const activePropertyKey = activeProperty?.key ?? '';

  const selectedKey = properties.some(property => property.key === selectedProperty)
    ? selectedProperty
    : activePropertyKey;

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      {request.error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-semantic-danger/30 bg-semantic-danger-subtle p-4" role="alert">
          <div className="flex items-start gap-2 text-sm text-semantic-danger">
            <AlertCircle aria-hidden="true" size={18} />
            <span>Historical pricing data could not be loaded.</span>
          </div>
          <button type="button" onClick={() => void request.retry()} className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink-primary focus-visible:outline">
            Retry
          </button>
        </div>
      )}

      <section className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-line bg-surface-panel p-4">
        <label className="block min-w-0 flex-1 sm:max-w-md">
          <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Property</span>
          <select
            aria-label="Select property for historical analytics"
            value={selectedKey}
            onChange={event => setSelectedProperty(event.target.value)}
            className="h-10 w-full rounded-md border border-line bg-surface-panel px-3 text-sm text-ink-primary focus-visible:outline"
            disabled={properties.length === 0}
          >
            {properties.length === 0 && <option value="">No data</option>}
            {properties.map(property => (
              <option key={property.key} value={property.key}>{property.name} · {property.city}</option>
            ))}
          </select>
        </label>
        <DataStateBadge state={request.dataState} updatedAt={request.updatedAt} compact />
      </section>

      {request.loading ? (
        <div className="rounded-lg border border-line bg-surface-panel p-8 text-sm text-ink-secondary" aria-busy="true">
          Loading historical pricing data…
        </div>
      ) : (
        <>
          <TrendChart
            data={trend.points}
            observations={trend.observations}
            property={activeProperty ? `${activeProperty.name} · ${activeProperty.city}` : undefined}
            dataState={request.dataState}
            updatedAt={request.updatedAt}
          />

          <section className="rounded-lg border border-line bg-surface-panel" aria-labelledby="availability-history-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <h2 id="availability-history-heading" className="text-sm font-semibold text-ink-primary">Latest availability observations</h2>
              <DataStateBadge state={request.dataState} updatedAt={request.updatedAt} compact />
            </div>
            {availabilityRecords.length === 0 ? (
              <p className="p-5 text-sm text-ink-muted">No data for this property.</p>
            ) : (
              <ul className="divide-y divide-line px-4">
                {availabilityRecords.map((record, index) => {
                  const status = availabilityOf(record);
                  return (
                    <li key={`${record.site}|${record.capturedAt}|${index}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink-primary">{otaLabels[record.site]}</p>
                        <p className="mt-1 text-xs text-ink-secondary">Check-in {formatCheckinDate(record.checkin)} · {formatTimestamp(record.capturedAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-semibold ${
                          status === 'available' ? 'text-semantic-success'
                            : status === 'sold_out' ? 'text-semantic-danger' : 'text-ink-secondary'
                        }`}>
                          {status === 'available' ? 'Available' : status === 'sold_out' ? 'Sold out' : 'Unknown'}
                        </p>
                        <p className="mt-1 tabular-nums text-xs text-ink-secondary">{formatINR(record.final)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
};
