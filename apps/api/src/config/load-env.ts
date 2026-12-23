import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** Loads .env from the repository root. Variables already set (Docker) are kept. */
export function loadEnv(): void {
  const file = join(process.cwd(), '..', '..', '.env');
  if (existsSync(file)) process.loadEnvFile(file);
}
