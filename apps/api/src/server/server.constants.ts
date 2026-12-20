/** The HTTP status of each answer the API gives besides 200. */
export enum HttpStatus {
  BadRequest = 400,
  NotFound = 404,
  TooManyRequests = 429,
  InternalServerError = 500,
  ServiceUnavailable = 503,
}

/** The lowest status that is the server's fault, not the request's. */
export const FIRST_SERVER_ERROR_STATUS = 500;

export const NOT_FOUND_MESSAGE = 'No endpoint at this path. GET /v1/pairs lists what the API serves.';

export const NO_RUN_MESSAGE = 'The collector has stored no run yet.';

export const BUSY_MESSAGE = 'Too many exports are under way. Try again later.';

/** Says nothing of the cause: an error from the database can name tables, hosts and users. */
export const INTERNAL_MESSAGE = 'The API failed. The same request may work later.';
