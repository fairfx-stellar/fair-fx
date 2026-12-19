import type { Database } from '../database/index.ts';
import { SELECT_RUN_VENUE_STATUSES_SQL } from './latest.constants.ts';
import type { RunHealth, VenueStatusRow } from './latest.types.ts';
import { readLatestRun } from './read-latest-run.ts';

/**
 * The latest run with how each venue answered in it, over every pair, direction and size. `null` when
 * no run is stored. Whether the run is too old to trust is for the caller to say: this reads no clock.
 */
export async function readHealth(database: Database): Promise<RunHealth | null> {
  const run = await readLatestRun(database);
  if (run === null) {
    return null;
  }

  const venues = await database.query<VenueStatusRow>(SELECT_RUN_VENUE_STATUSES_SQL, [run.id]);

  return { run, venues: venues.rows };
}
