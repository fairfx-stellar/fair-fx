import type { Database } from '@fair-fx/db';
import { readExport, readHealth, readHistory, readLatestQuotes } from '@fair-fx/db/reads';
import { API_EXPORT_PAGE_RUNS } from './ports.constants.ts';
import type { ApiPorts } from './ports.types.ts';

/** The runs stored in `database` and the machine's clock. */
export function livePorts(database: Database): ApiPorts {
  return {
    latestQuotes: (query) => readLatestQuotes(database, query),
    health: () => readHealth(database),
    history: (query) => readHistory(database, query),
    exportPages: (query) => readExport(database, query, API_EXPORT_PAGE_RUNS),
    now: () => new Date(),
  };
}
