import { FIRST_SERVER_ERROR_STATUS, HttpStatus } from './server.constants.ts';

/**
 * True for an error the framework raised on a request it could not read, such as a malformed URL: it
 * carries a 4xx status and a message written for the client.
 */
export function isClientError(error: unknown): error is Error & { readonly statusCode: number } {
  if (!(error instanceof Error) || !('statusCode' in error) || typeof error.statusCode !== 'number') {
    return false;
  }

  return error.statusCode >= HttpStatus.BadRequest && error.statusCode < FIRST_SERVER_ERROR_STATUS;
}
