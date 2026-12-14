const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://mcatechspace.in',
  'https://www.mcatechspace.in',
  'https://rvscas-devsphere.vercel.app',
  'https://rvscasmcafsd2k25.in',
  'https://www.rvscasmcafsd2k25.in',
];

module.exports = function allowedOrigins(extra = '') {
  const envOrigins = extra
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ORIGINS, ...envOrigins]));
};
