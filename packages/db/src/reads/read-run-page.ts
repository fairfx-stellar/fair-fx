import type { Database } from '../database/index.ts';
import { SELECT_RUN_PAGE_SQL } from './export.constants.ts';
import type { ExportQuery, PagedRun } from './export.types.ts';

/** The next `pageRuns` runs of `query`'s range after slot `after`, or from its start when `null`. */
export async function readRunPage(
  database: Database,
  query: ExportQuery,
  after: Date | null,
  pageRuns: number,
): Promise<readonly PagedRun[]> {
  const page = await database.query<PagedRun>(SELECT_RUN_PAGE_SQL, [query.from, query.to, after, pageRuns]);

  return page.rows;
}
