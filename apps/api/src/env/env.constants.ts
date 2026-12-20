import { fileURLToPath } from 'node:url';

/** The repo's `config/` folder, found from this file in `src/env/` or `dist/env/` of the API. */
export const DEFAULT_CONFIG_DIR = fileURLToPath(new URL('../../../../config', import.meta.url));

/** This machine only. A container sets `HOST` to `0.0.0.0` to be reached from outside it. */
export const DEFAULT_HOST = '127.0.0.1';

export const DEFAULT_PORT = 8080;

export const LARGEST_PORT = 65_535;

/** Two requests a second from one address, kept up for a minute. */
export const DEFAULT_REQUESTS_PER_MINUTE = 120;

export const DEFAULT_EXPORTS_PER_HOUR = 10;

/** As many as were measured to fit in a heap of 128 MB, each holding one page of `API_EXPORT_PAGE_RUNS`. */
export const DEFAULT_EXPORTS_AT_ONCE = 5;
