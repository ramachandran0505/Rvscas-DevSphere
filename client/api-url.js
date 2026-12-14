export function apiUrl(value, build) {
  const raw = value?.trim() || (!build && 'http://localhost:5001/api');
  const invalid = new Error('Set VITE_API_URL to an absolute API URL ending in /api. Builds require HTTPS and a non-local host.');
  if (!raw || !/^https?:\/\//i.test(raw) || /[?#\\\s]/.test(raw)) throw invalid;
  const url = URL.parse(raw);
  if (!url || url.username || url.password || !url.pathname.endsWith('/api') && !url.pathname.endsWith('/api/')) throw invalid;
  const host = url.hostname.replace(/\.$/, '');
  if (build && (url.protocol !== 'https:' || /(^|\.)localhost$|^127\.|^0\.0\.0\.0$|^\[::1?\]$/.test(host))) throw invalid;
  return url.href.replace(/\/$/, '');
}
