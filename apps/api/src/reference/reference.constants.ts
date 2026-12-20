import { ApiErrorCode } from '@fair-fx/api-schema';

export const OPENAPI_VERSION = '3.1.0';

export const API_TITLE = 'FairFX API';

/** The version of the API: the first segment of every path. */
export const API_VERSION = 'v1';

/** Relative, so the document is right under whatever host serves it. */
export const SERVER_URL = '/';

export const SUCCESS_STATUS = '200';

/** The type JSON Schema gives `null`. */
export const NULL_TYPE = 'null';

export const JSON_MEDIA = 'application/json';

export const CSV_MEDIA = 'text/csv';

export const HTML_CONTENT_TYPE = 'text/html; charset=utf-8';

/** The page loads nothing and runs nothing: its one style sheet is in the page. */
export const PAGE_CONTENT_SECURITY_POLICY = "default-src 'none'; style-src 'unsafe-inline'";

/** The name of the error body among the document's schemas, and how a response points at it. */
export const ERROR_SCHEMA_NAME = 'Error';
export const ERROR_SCHEMA_REF = `#/components/schemas/${ERROR_SCHEMA_NAME}`;

/**
 * A value to show for each parameter whose schema lists none, by parameter name. zod keeps no example
 * on a schema that changes what it reads, so they are kept here.
 */
export const PARAMETER_EXAMPLES: Readonly<Record<string, string>> = {
  max_shortfall_bps: '100',
  from: '2026-12-01',
  to: '2026-12-02',
};

/** The error codes every endpoint can answer. */
export const COMMON_ERRORS: readonly ApiErrorCode[] = [ApiErrorCode.RateLimited, ApiErrorCode.Internal];

/** What each error code means, as the reference says it. */
export const ERROR_MEANING: Readonly<Record<ApiErrorCode, string>> = {
  [ApiErrorCode.BadRequest]: 'A query parameter is missing, unknown or has a value the endpoint does not take.',
  [ApiErrorCode.NotFound]: 'No endpoint at this path.',
  [ApiErrorCode.NoRun]: 'The collector has stored no run yet, so there is nothing to serve.',
  [ApiErrorCode.RateLimited]:
    'Too many requests came from this address. The `retry-after` header says how many seconds to wait.',
  [ApiErrorCode.Busy]: 'As many exports as the API sends at once are under way. The same request may work once one ends.',
  [ApiErrorCode.Internal]: 'The API failed. The same request may work later.',
};
