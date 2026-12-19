import type { Database } from '../database/index.ts';
import { SELECT_HISTORY_ROWS_SQL } from './history.constants.ts';
import type { HistoryQuery, HistoryRow } from './history.types.ts';

/**
 * What one venue answered for one size in each run of `query`'s range, in slot order, whatever the
 * status. A run that did not ask the venue for that size adds no row.
 *
 * Everything is read at once, a row per 5 minute slot, so the caller keeps the range short.
 */
export async function readHistory(database: Database, query: HistoryQuery): Promise<readonly HistoryRow[]> {
  const history = await database.query<HistoryRow>(SELECT_HISTORY_ROWS_SQL, [
    query.pair,
    query.direction,
    query.venue,
    query.amountIn.toString(),
    query.from,
    query.to,
  ]);

  return history.rows;
}
