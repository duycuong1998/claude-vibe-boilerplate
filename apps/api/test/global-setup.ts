import { execSync } from 'node:child_process';
import { loadEnv } from '../src/config/load-env.js';

export default function setup(): void {
  loadEnv();
  const url = process.env['TEST_DATABASE_URL'];
  if (!url) throw new Error('TEST_DATABASE_URL is missing. See .env.example.');
  // Tests delete data, so they may only run on a database whose name ends with _test.
  if (!new URL(url).pathname.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL must point to a database whose name ends with _test.');
  }
  process.env['DATABASE_URL'] = url;
  execSync('pnpm exec prisma migrate deploy', { stdio: 'pipe', env: process.env });
}
