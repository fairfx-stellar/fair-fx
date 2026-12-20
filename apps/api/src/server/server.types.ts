import type { ErrorResponse } from '@fair-fx/api-schema';

/** An answer that is not a 200. */
export interface ErrorReply {
  readonly status: number;
  readonly body: ErrorResponse;
}
