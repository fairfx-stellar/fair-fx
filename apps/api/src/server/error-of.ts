import { ERROR_STATUS, type ApiErrorCode } from '@fair-fx/api-schema';
import type { ErrorReply } from './server.types.ts';

/** The answer that says `code` with `message`, under the status the API gives that code. */
export function errorOf(code: ApiErrorCode, message: string): ErrorReply {
  return { status: ERROR_STATUS[code], body: { error: { code, message } } };
}
