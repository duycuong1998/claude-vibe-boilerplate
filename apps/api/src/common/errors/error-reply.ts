import type { ApiErrorBody } from '@app/shared';
import type { ChainHandler } from '../responsibility-chain.js';

export type ErrorReply = { status: number; body: ApiErrorBody };

/** Contract of one error-handling link. */
export type ErrorHandler = ChainHandler<unknown, ErrorReply>;
