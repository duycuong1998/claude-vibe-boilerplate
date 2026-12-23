import { HttpException } from '@nestjs/common';
import type { ErrorHandler, ErrorReply } from './error-reply.js';

const CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
};

/** Expected errors thrown by business code. Their message is written for users, so it is sent as is. */
export class HttpErrorHandler implements ErrorHandler {
  /**
   * Turns an HTTP error below 500 into a reply.
   *
   * @param error - The error to inspect.
   * @returns The reply, or `undefined` for non-HTTP errors and 5xx errors.
   */
  handle(error: unknown): ErrorReply | undefined {
    if (!(error instanceof HttpException)) return undefined;
    const status = error.getStatus();
    if (status >= 500) return undefined;
    return { status, body: { error: error.message, code: CODES[status] ?? 'REQUEST_FAILED' } };
  }
}
