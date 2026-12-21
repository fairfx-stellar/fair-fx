import { ReferencePath } from '@fair-fx/api-schema';

/** The lowest status that is the request's fault. */
export const FIRST_CLIENT_ERROR_STATUS = 400;

/** The lowest status that is the server's fault, not the request's. */
export const FIRST_SERVER_ERROR_STATUS = 500;

export const NOT_FOUND_MESSAGE = `No endpoint at this path. GET ${ReferencePath.Page} describes every endpoint.`;

export const NO_RUN_MESSAGE = 'The collector has stored no run yet.';

export const BUSY_MESSAGE = 'Too many exports are under way. Try again later.';

/** The headers a page on another site may read: how long to wait after a 429, and what is left of the limit. */
export const EXPOSED_HEADERS = 'retry-after, x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-reset';

/** Every method the API answers. */
export const READ_METHODS = 'GET, HEAD';

/** How long a browser may keep the answer to its preflight: a day. */
export const PREFLIGHT_MAX_AGE_SECONDS = '86400';

/** Says nothing of the cause: an error from the database can name tables, hosts and users. */
export const INTERNAL_MESSAGE = 'The API failed. The same request may work later.';
