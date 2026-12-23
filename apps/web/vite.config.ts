import react from '@vitejs/plugin-react';
import { join } from 'node:path';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, join(import.meta.dirname, '../..'), ['API_', 'WEB_']);
  const apiUrl = env['API_URL'] ?? `http://127.0.0.1:${env['API_PORT'] ?? '3000'}`;
  return {
    plugins: [react()],
    resolve: { alias: { '@': join(import.meta.dirname, 'src') } },
    // Listens on every address only inside Docker, where the port is still published to this machine only.
    server: { host: env['WEB_HOST'] ?? 'localhost', proxy: { '/api': apiUrl } },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['src/test/setup.ts'],
    },
  };
});
