import { apiErrorSchema } from '@app/shared';
import type { z } from 'zod';
import { ApiError } from './ApiError';

const FALLBACK_MESSAGE = 'Something went wrong on the server, please try again later';

/**
 * Sends a request and turns every failure into an `ApiError`.
 *
 * @param method - HTTP method.
 * @param path - Path after `/api`, starting with `/`.
 * @param body - Data sent as JSON, omitted when there is nothing to send.
 * @returns A 2xx response.
 * @throws ApiError when the connection fails or the server reports an error.
 */
async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const init: RequestInit = { method };
  if (body !== undefined) {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = JSON.stringify(body);
  }
  const response = await fetch(`/api${path}`, init).catch(() => {
    throw new ApiError('Could not reach the server', 0, 'NETWORK');
  });
  if (response.ok) return response;
  const parsed = apiErrorSchema.safeParse(await response.json().catch(() => undefined));
  if (parsed.success) throw new ApiError(parsed.data.error, response.status, parsed.data.code);
  throw new ApiError(FALLBACK_MESSAGE, response.status, 'UNKNOWN');
}

/** The only place that calls the server. Every response is validated with a schema. */
export const apiClient = {
  /**
   * Fetches data.
   *
   * @param path - Path after `/api`, starting with `/`.
   * @param schema - Schema the response must match.
   * @returns Validated data.
   */
  async get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const response = await send('GET', path);
    return schema.parse(await response.json());
  },
  /**
   * Sends new data.
   *
   * @param path - Path after `/api`, starting with `/`.
   * @param body - Data sent as JSON.
   * @param schema - Schema the response must match.
   * @returns Validated data.
   */
  async post<T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
    const response = await send('POST', path, body);
    return schema.parse(await response.json());
  },
  /**
   * Deletes data.
   *
   * @param path - Path after `/api`, starting with `/`.
   */
  async delete(path: string): Promise<void> {
    await send('DELETE', path);
  },
};
