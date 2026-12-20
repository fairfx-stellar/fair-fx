import { ApiErrorCode } from '@fair-fx/api-schema';
import { ExportsBusyError } from '../export/index.ts';
import { RateLimitError } from '../limit/index.ts';
import { NoRunError, RequestError } from '../request/index.ts';
import { errorOf } from './error-of.ts';
import { isClientError } from './is-client-error.ts';
import { BUSY_MESSAGE, INTERNAL_MESSAGE, NO_RUN_MESSAGE } from './server.constants.ts';
import type { ErrorReply } from './server.types.ts';

/**
 * How the API answers a request that threw `error`. Only an error written for the client keeps its
 * message; anything else, a database failure included, is answered with a fixed text.
 */
export function errorReply(error: unknown): ErrorReply {
  if (error instanceof RequestError) {
    return errorOf(ApiErrorCode.BadRequest, error.message);
  }

  if (error instanceof RateLimitError) {
    return errorOf(ApiErrorCode.RateLimited, error.message);
  }

  if (error instanceof NoRunError) {
    return errorOf(ApiErrorCode.NoRun, NO_RUN_MESSAGE);
  }

  if (error instanceof ExportsBusyError) {
    return errorOf(ApiErrorCode.Busy, BUSY_MESSAGE);
  }

  if (isClientError(error)) {
    return { ...errorOf(ApiErrorCode.BadRequest, error.message), status: error.statusCode };
  }

  return errorOf(ApiErrorCode.Internal, INTERNAL_MESSAGE);
}
