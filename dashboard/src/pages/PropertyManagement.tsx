import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DataStateBadge } from '../components/ui/DataStateBadge';
import { useProperties } from '../hooks/usePricingRecords';
import { propertyService } from '../services/propertyService';

export const PropertyManagement: React.FC = () => {
  const request = useProperties();
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', city: '' });
  const [submitting, setSubmitting] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  const properties = useMemo(() => request.data.filter(property =>
    `${property.name} ${property.city}`.toLowerCase().includes(search.toLowerCase())
  ), [request.data, search]);

  const handleAddProperty = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = { name: formData.name.trim(), city: formData.city.trim() };
    if (!data.name || !data.city) {
      setOperationError('Enter both a property name and city.');
      return;
    }
    setSubmitting(true);
    setOperationError(null);
    try {
      const result = await propertyService.createProperty(data);
      if (!result.ok) {
        setOperationError(result.message);
        return;
      }
      setShowAddForm(false);
      setFormData({ name: '', city: '' });
      await request.retry();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Mark ${name} inactive?`)) return;
    setOperationError(null);
    try {
      const result = await propertyService.deleteProperty(id);
      if (!result.ok) {
        setOperationError(result.message);
        return;
      }
      await request.retry();
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : 'Unable to update property status.');
    }
  };

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      <section className="rounded-lg border border-line bg-surface-panel p-4 sm:p-5" aria-labelledby="property-management-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="property-management-heading" className="text-lg font-semibold text-ink-primary">Property portfolio</h2>
            <p className="mt-1 text-sm text-ink-secondary">Property IDs are read-only and remain unchanged.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DataStateBadge state={request.dataState} updatedAt={request.updatedAt} />
            <button
              type="button"
              onClick={() => setShowAddForm(value => !value)}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-brand px-3 py-2 text-sm font-medium text-brand-contrast hover:bg-brand-hover focus-visible:outline"
              style={{ backgroundColor: 'var(--color-brand)', color: 'var(--color-brand-contrast)' }}
            >
              <Plus aria-hidden="true" size={16} /> Add property
            </button>
          </div>
        </div>

        {request.error && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-semantic-danger/30 bg-semantic-danger-subtle p-3" role="alert">
            <p className="text-sm text-semantic-danger">Properties could not be loaded from the backend.</p>
            <button type="button" onClick={() => void request.retry()} className="rounded-md border border-line px-3 py-2 text-sm text-ink-primary focus-visible:outline">
              Retry
            </button>
          </div>
        )}
        {operationError && (
          <p className="mt-4 rounded-md border border-semantic-danger/30 bg-semantic-danger-subtle p-3 text-sm text-semantic-danger" role="alert">
            {operationError}
          </p>
        )}

        {showAddForm && (
          <form onSubmit={handleAddProperty} className="mt-5 grid grid-cols-1 items-end gap-3 rounded-md border border-line bg-surface-muted p-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Property name</span>
              <input
                required
                value={formData.name}
                onChange={event => setFormData(current => ({ ...current, name: event.target.value }))}
                className="h-10 w-full rounded-md border border-line bg-surface-panel px-3 text-sm text-ink-primary focus-visible:outline"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-medium text-ink-secondary">City</span>
              <input
                required
                value={formData.city}
                onChange={event => setFormData(current => ({ ...current, city: event.target.value }))}
                className="h-10 w-full rounded-md border border-line bg-surface-panel px-3 text-sm text-ink-primary focus-visible:outline"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-10 rounded-md bg-brand px-3 text-sm font-medium text-brand-contrast hover:bg-brand-hover disabled:opacity-50 focus-visible:outline"
                style={{ backgroundColor: 'var(--color-brand)', color: 'var(--color-brand-contrast)' }}
              >
                {submitting ? 'Saving…' : 'Create property'}
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="min-h-10 rounded-md border border-line px-3 text-sm text-ink-primary hover:bg-surface-panel focus-visible:outline">
                Cancel
              </button>
            </div>
          </form>
        )}

        <label className="mt-5 block max-w-lg">
          <span className="mb-1 block text-[13px] font-medium text-ink-secondary">Search properties</span>
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Name or city"
            className="h-10 w-full rounded-md border border-line bg-surface-panel px-3 text-sm text-ink-primary placeholder:text-ink-muted focus-visible:outline"
          />
        </label>
      </section>

      {request.loading ? (
        <div className="rounded-lg border border-line bg-surface-panel p-8 text-sm text-ink-secondary" aria-busy="true">Loading properties…</div>
      ) : properties.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface-panel p-8 text-center text-sm text-ink-secondary">
          {request.data.length === 0 ? 'No property data is available.' : 'No properties match this search.'}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-panel">
          <div className="overflow-x-auto focus-visible:outline" tabIndex={0} aria-label="Property portfolio table">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="sticky top-0 bg-surface-muted text-left text-ink-secondary">
                <tr>
                  <th className="px-4 py-3 font-medium">Property</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">OTA links</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {properties.map(property => (
                  <tr key={property.id} className="hover:bg-surface-muted">
                    <td className="px-4 py-3">
                      <span className="block font-medium text-ink-primary">{property.name || 'No data'}</span>
                      <span className="font-mono text-xs text-ink-muted">{property.id || 'No data'}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{property.city || 'No data'}</td>
                    <td className="px-4 py-3 text-ink-secondary">
                      {[
                        ['Housr', property.housrUrl],
                        ['MMT', property.mmtUrl],
                        ['Goibibo', property.goibiboUrl]
                      ].map(([label, url]) => (
                        url
                          ? <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="mr-3 text-brand underline-offset-2 hover:underline focus-visible:outline">{label}</a>
                          : <span key={label} className="mr-3 text-ink-muted">{label}: No data</span>
                      ))}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-line px-2 py-1 text-xs text-ink-secondary">
                        {property.active === null ? 'Unknown' : property.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {property.active === true && property.id && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(property.id, property.name)}
                          aria-label={`Deactivate ${property.name}`}
                          className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line px-3 text-sm text-semantic-danger hover:bg-semantic-danger-subtle focus-visible:outline"
                        >
                          <Trash2 aria-hidden="true" size={15} /> Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line p-3 text-xs text-ink-muted">
            Editing is unavailable: the existing management edit form submits through the create handler. No edit control is shown.
          </p>
        </div>
      )}
    </div>
  );
};
