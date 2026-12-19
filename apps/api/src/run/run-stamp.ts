import { STALE_AFTER_SECONDS, type RunStamp } from '@fair-fx/api-schema';
import { parseEnumValue, ReferenceState, unixSecondsOf } from '@fair-fx/core';
import type { LatestRunRow } from '@fair-fx/db/reads';

/**
 * What a response says about the run it is served from, read at `now`. The run is stale once it started
 * more than 15 minutes before `now`.
 */
export function runStamp(run: LatestRunRow, now: Date): RunStamp {
  return {
    run_time: run.started_at.toISOString(),
    stale: unixSecondsOf(now) - unixSecondsOf(run.started_at) > BigInt(STALE_AFTER_SECONDS),
    reference_state: parseEnumValue(ReferenceState, run.reference_state, 'reference_state'),
  };
}
