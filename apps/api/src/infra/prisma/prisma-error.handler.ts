import type { ErrorHandler, ErrorReply } from '../../common/errors/error-reply.js';
import { Prisma } from '../../generated/prisma/client.js';

const REPLIES: Record<string, ErrorReply> = {
  P2002: { status: 409, body: { error: 'This record already exists', code: 'CONFLICT' } },
  P2003: { status: 409, body: { error: 'Related record is invalid', code: 'CONFLICT' } },
  P2025: { status: 404, body: { error: 'Record not found', code: 'NOT_FOUND' } },
};

/** Turns database constraint errors into messages users understand. */
export class PrismaErrorHandler implements ErrorHandler {
  /**
   * Turns a known Prisma error into a reply.
   *
   * @param error - The error to inspect.
   * @returns A 404 or 409 reply, or `undefined` when the error is not in the list.
   */
  handle(error: unknown): ErrorReply | undefined {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return undefined;
    return REPLIES[error.code];
  }
}
