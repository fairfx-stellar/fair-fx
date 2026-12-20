import { ApiErrorCode } from '@fair-fx/api-schema';
import { ExportsBusyError } from '../export/index.ts';
import { RateLimitError } from '../limit/index.ts';
import { NoRunError, RequestError } from '../request/index.ts';
import { isClientError } from './is-client-error.ts';
import { BUSY_MESSAGE, HttpStatus, INTERNAL_MESSAGE, NO_RUN_MESSAGE } from './server.constants.ts';
import type { ErrorReply } from './server.types.ts';

/**
 * How the API answers a request that threw `error`. Only an error written for the client keeps its
 * message; anything else, a database failure included, is answered with a fixed text.
 */
export function errorReply(error: unknown): ErrorReply {
  if (error instanceof RequestError) {
    return { status: HttpStatus.BadRequest, body: { error: { code: ApiErrorCode.BadRequest, message: error.message } } };
  }

  if (error instanceof RateLimitError) {
    return { status: HttpStatus.TooManyRequests, body: { error: { code: ApiErrorCode.RateLimited, message: error.message } } };
  }

  if (error instanceof NoRunError) {
    return { status: HttpStatus.ServiceUnavailable, body: { error: { code: ApiErrorCode.NoRun, message: NO_RUN_MESSAGE } } };
  }

  if (error instanceof ExportsBusyError) {
    return { status: HttpStatus.ServiceUnavailable, body: { error: { code: ApiErrorCode.Busy, message: BUSY_MESSAGE } } };
  }

  if (isClientError(error)) {
    return { status: error.statusCode, body: { error: { code: ApiErrorCode.BadRequest, message: error.message } } };
  }

  return {
    status: HttpStatus.InternalServerError,
    body: { error: { code: ApiErrorCode.Internal, message: INTERNAL_MESSAGE } },
  };
}
