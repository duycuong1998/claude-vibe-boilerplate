import { z } from 'zod';

/** Error codes the API sends. Compare with these instead of typing the text again. */
export const ERROR_CODES = {
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  REQUEST_FAILED: 'REQUEST_FAILED',
  INTERNAL: 'INTERNAL',
} as const;

/** Shape of every API error. `error` is a message for users and is shown as is. */
export const apiErrorSchema = z.object({ error: z.string(), code: z.string() });
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
