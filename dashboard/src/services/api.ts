const configuredApiBase = import.meta.env.VITE_API_URL?.trim();
const defaultApiBase = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';
const apiBase = (configuredApiBase ? `${configuredApiBase}/api` : defaultApiBase).replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${apiBase}/${path.replace(/^\/+/, '')}`;
}
