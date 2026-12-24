import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { ERROR_CODES } from '@app/shared';
import type { Response } from 'express';
import { ResponsibilityChain } from '../responsibility-chain.js';
import type { ErrorHandler, ErrorReply } from './error-reply.js';

/** Sends every error through the chain. Errors no link accepts are logged and their details stay hidden. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);
  private readonly chain: ResponsibilityChain<unknown, ErrorReply>;

  /**
   * Builds the error-handling chain.
   *
   * @param handlers - Links, asked in array order.
   */
  constructor(handlers: readonly ErrorHandler[]) {
    this.chain = new ResponsibilityChain(handlers, (error) => this.replyUnexpected(error));
  }

  /**
   * Replies to the caller. Does nothing when part of the response was already sent.
   *
   * @param error - Anything thrown while handling the request.
   * @param host - NestJS context, used to get the HTTP response.
   */
  async catch(error: unknown, host: ArgumentsHost): Promise<void> {
    const response = host.switchToHttp().getResponse<Response>();
    const { status, body } = await this.chain.handle(error);
    if (response.headersSent) return;
    response.status(status).json(body);
  }

  /**
   * Logs the full error and replies with a generic message, so internal details stay hidden.
   *
   * @param error - An error no link accepted.
   * @returns A 5xx reply, keeping the HTTP status when the error has one.
   */
  private replyUnexpected(error: unknown): ErrorReply {
    this.logger.error(error instanceof Error ? error.stack : String(error));
    return {
      status: error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR,
      body: {
        error: 'Something went wrong on the server, please try again later',
        code: ERROR_CODES.INTERNAL,
      },
    };
  }
}
