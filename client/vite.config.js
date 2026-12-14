import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { apiUrl } from './api-url.js';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const base = apiUrl(env.VITE_API_URL, command === 'build');
  return {
    plugins: [react()],
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify(base) },
  };
});
