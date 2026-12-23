import { defineConfig } from 'prisma/config';
import { loadEnv } from './src/config/load-env.js';

loadEnv();

export default defineConfig({
  schema: 'prisma/schema',
  migrations: { path: 'prisma/migrations' },
  // `prisma generate` needs no database connection, so the URL may be missing.
  datasource: { url: process.env['DATABASE_URL'] ?? '' },
});
