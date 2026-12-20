/** The path of each endpoint. Each answers a GET: `Export` with CSV, the others with JSON. */
export enum ApiPath {
  Pairs = '/v1/pairs',
  Rates = '/v1/rates',
  SafeSize = '/v1/safe-size',
  History = '/v1/history',
  Health = '/v1/health',
  Export = '/v1/export.csv',
}

/** Where the API describes itself: `Page` for a person to read, `Document` as OpenAPI JSON for a tool. */
export enum ReferencePath {
  Page = '/v1/docs',
  Document = '/v1/openapi.json',
}

/** Why a request got no data. */
export enum ApiErrorCode {
  /** A query parameter is missing, unknown or has a value the endpoint does not take. */
  BadRequest = 'bad_request',
  /** No endpoint at this path. */
  NotFound = 'not_found',
  /** The collector has stored no run yet, so there is nothing to serve. */
  NoRun = 'no_run',
  /** Too many requests came from this address. The `retry-after` header says how many seconds to wait. */
  RateLimited = 'rate_limited',
  /** As many exports as the API sends at once are under way. The same request may work once one ends. */
  Busy = 'busy',
  /** The API failed. The same request may work later. */
  Internal = 'internal',
}

/** The HTTP status each error code is answered with. */
export const ERROR_STATUS: Readonly<Record<ApiErrorCode, number>> = {
  [ApiErrorCode.BadRequest]: 400,
  [ApiErrorCode.NotFound]: 404,
  [ApiErrorCode.NoRun]: 503,
  [ApiErrorCode.RateLimited]: 429,
  [ApiErrorCode.Busy]: 503,
  [ApiErrorCode.Internal]: 500,
};

/** What every response with venue amounts says about them. */
export const QUOTES_NOTE = 'Quotes, not executed trades.';

export const SECONDS_PER_MINUTE = 60;

/**
 * A response is `stale` when the run it is served from started longer ago than this: 15 minutes, three
 * of the collector's 5 minute slots.
 */
export const STALE_AFTER_SECONDS = 900;

/** The longest range one history request covers, `from` to `to`: 7 days. */
export const MAX_HISTORY_SECONDS = 604_800;

/** The longest range one export covers, `from` to `to`: 31 days. */
export const MAX_EXPORT_SECONDS = 2_678_400;

/** The decimals of a venue's `rate`, the output per unit of input. */
export const RATE_DECIMALS = 7;
