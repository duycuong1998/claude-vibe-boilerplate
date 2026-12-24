import { ERROR_CODES } from '@app/shared';
import { HttpStatus } from '@nestjs/common';
import type { ErrorHandler, ErrorReply } from '../../common/errors/error-reply.js';
import { Prisma } from '../../generated/prisma/client.js';

const REPLIES: Record<string, ErrorReply> = {
  P2002: {
    status: HttpStatus.CONFLICT,
    body: { error: 'This record already exists', code: ERROR_CODES.CONFLICT },
  },
  P2003: {
    status: HttpStatus.CONFLICT,
    body: { error: 'Related record is invalid', code: ERROR_CODES.CONFLICT },
  },
  P2025: {
    status: HttpStatus.NOT_FOUND,
    body: { error: 'Record not found', code: ERROR_CODES.NOT_FOUND },
  },
};

/** Turns database constraint errors into messages users understand. */
export class PrismaErrorHandler implements ErrorHandler {
  /**
   * Turns a known Prisma error into a reply.
   *
   * @param error - The error to inspect.
   * @returns A 404 or HttpStatus.CONFLICT reply, or `undefined` when the error is not in the list.
   */
  handle(error: unknown): ErrorReply | undefined {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return undefined;
    return REPLIES[error.code];
  }
}
