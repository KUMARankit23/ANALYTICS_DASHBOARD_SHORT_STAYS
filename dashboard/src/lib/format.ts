const wholeINR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

const preciseINR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 20
});

const wholeNumber = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0
});

function isFiniteNumber(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && Number.isFinite(value);
}

export function formatINR(value: number | null | undefined): string {
  if (!isFiniteNumber(value) || value === 0) return 'No data';
  return wholeINR.format(value);
}

export function formatINRExact(value: number | null | undefined): string {
  if (!isFiniteNumber(value) || value === 0) return 'No data';
  return preciseINR.format(value);
}

export function formatNumber(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return 'No data';
  return wholeNumber.format(value);
}

export function formatTimestamp(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined || value === '') return 'No data';
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return 'No data';

  const dateText = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  }).format(date);
  const timeParts = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  }).formatToParts(date);
  const hourMinute = timeParts
    .filter(part => part.type === 'hour' || part.type === 'minute')
    .map(part => part.value)
    .join(':');
  const period = timeParts.find(part => part.type === 'dayPeriod')?.value.toUpperCase();

  return `${dateText}, ${hourMinute} ${period ?? ''}`.trim();
}

export function formatCaptureDate(value: string | null | undefined): string {
  if (!value) return 'No data';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'No data';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  }).format(date);
}

export function formatCheckinDate(value: string | null | undefined): string {
  if (!value) return 'No data';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return 'No data';

  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (!Number.isFinite(date.getTime())) return 'No data';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}

export function formatPercent(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return 'No data';
  return `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(value)}%`;
}
