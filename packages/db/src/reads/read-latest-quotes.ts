import type { Database } from '../database/index.ts';
import { SELECT_RUN_QUOTES_SQL, SELECT_RUN_REFERENCE_SQL } from './latest.constants.ts';
import type { LatestQuoteRow, LatestQuotes, LatestQuotesQuery, LatestReferenceRow } from './latest.types.ts';
import { readLatestRun } from './read-latest-run.ts';

/**
 * What the latest run stored for the pair and direction of `query`: its reference read and every quote,
 * at every venue and size. `null` when no run is stored.
 *
 * The run is returned whatever it holds, so the caller always learns how old the data is: with no
 * reference when it stored no read of the symbol, and with no quotes when it quoted nothing of the pair.
 * A stored run never changes, so the three reads see one run.
 */
export async function readLatestQuotes(database: Database, query: LatestQuotesQuery): Promise<LatestQuotes | null> {
  const run = await readLatestRun(database);
  if (run === null) {
    return null;
  }

  const references = await database.query<LatestReferenceRow>(SELECT_RUN_REFERENCE_SQL, [
    run.id,
    query.referenceSource,
    query.referenceSymbol,
  ]);
  const quotes = await database.query<LatestQuoteRow>(SELECT_RUN_QUOTES_SQL, [run.id, query.pair, query.direction]);

  return { run, reference: references.rows[0] ?? null, quotes: quotes.rows };
}
