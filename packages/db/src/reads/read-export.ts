import type { Database } from '../database/index.ts';
import { EXPORT_PAGE_RUNS, SELECT_EXPORT_ROWS_SQL } from './export.constants.ts';
import type { ExportQuery, ExportRow } from './export.types.ts';
import { readRunPage } from './read-run-page.ts';

/**
 * The stored quotes `query` asks for, a page of `pageRuns` runs at a time, so an export of weeks is
 * never held in memory whole. Pages come in slot order and a page is never empty; a run without a
 * quote of the pair adds no row.
 */
export async function* readExport(
  database: Database,
  query: ExportQuery,
  pageRuns: number = EXPORT_PAGE_RUNS,
): AsyncGenerator<readonly ExportRow[]> {
  let after: Date | null = null;
  for (;;) {
    const runs = await readRunPage(database, query, after, pageRuns);
    const last = runs.at(-1);
    if (last === undefined) {
      return;
    }

    const rows = await database.query<ExportRow>(SELECT_EXPORT_ROWS_SQL, [
      runs.map((run) => run.id),
      query.pair,
      query.referenceSource,
      query.referenceSymbol,
    ]);
    if (rows.rows.length > 0) {
      yield rows.rows;
    }

    after = last.slot;
  }
}
