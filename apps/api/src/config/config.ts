import { z } from 'zod';

const DEFAULT_API_PORT = 3000;

const configSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(DEFAULT_API_PORT),
  DATABASE_URL: z.string().min(1),
  S3_ENDPOINT: z.url(),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
});
export type AppConfig = z.infer<typeof configSchema>;

export const APP_CONFIG = Symbol('APP_CONFIG');

/**
 * Reads and validates configuration, so the app stops at startup when something is missing.
 *
 * @param env - Environment variables, usually `process.env`.
 * @returns Validated and converted configuration.
 * @throws Error naming the missing or invalid variables, never their values.
 */
export function readConfig(env: NodeJS.ProcessEnv): AppConfig {
  const result = configSchema.safeParse(env);
  if (result.success) return result.data;
  const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
  throw new Error(`Missing or invalid environment variables: ${names}. See .env.example.`);
}
