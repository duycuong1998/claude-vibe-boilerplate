import { z } from 'zod';

/** Shape of every API error. `error` is a message for users and is shown as is. */
export const apiErrorSchema = z.object({ error: z.string(), code: z.string() });
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
