import type { Database } from '../database/index.ts';
import { SELECT_LATEST_RUN_SQL } from './latest.constants.ts';
import type { LatestRunRow } from './latest.types.ts';

/** The stored run with the latest slot, or `null` when no run is stored. */
export async function readLatestRun(database: Database): Promise<LatestRunRow | null> {
  const latest = await database.query<LatestRunRow>(SELECT_LATEST_RUN_SQL);

  return latest.rows[0] ?? null;
}
