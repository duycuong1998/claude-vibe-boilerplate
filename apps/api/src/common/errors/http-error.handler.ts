import { ERROR_CODES } from '@app/shared';
import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorHandler, ErrorReply } from './error-reply.js';

/** Statuses from here up are server faults, whose details stay hidden. */
const FIRST_SERVER_ERROR_STATUS = 500;
const CODES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODES.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.NOT_FOUND,
  [HttpStatus.CONFLICT]: ERROR_CODES.CONFLICT,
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
    if (status >= FIRST_SERVER_ERROR_STATUS) return undefined;
    return {
      status,
      body: { error: error.message, code: CODES[status] ?? ERROR_CODES.REQUEST_FAILED },
    };
  }
}
