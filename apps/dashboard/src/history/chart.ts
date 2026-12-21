import type { HistoryPoint } from '@fair-fx/api-schema';
import { HistoryRange } from '../api/index.ts';
import { bucketTimes, bucketValues } from './buckets.ts';
import { BUCKET_MS } from './history.constants.ts';
import type { HistoryChart } from './history.types.ts';

/** One venue's runs over the range. */
export interface VenueHistory {
  readonly venue: string;
  readonly points: readonly HistoryPoint[];
}

/**
 * The lines of a chart over `range` from `fromMs` to `toMs`: one point per bucket of the range. The
 * buckets start on whole hours in UTC, so the first one may hold fewer runs.
 */
export function historyChart(range: HistoryRange, fromMs: number, toMs: number, histories: readonly VenueHistory[]): HistoryChart {
  const bucketMs = BUCKET_MS[range];
  const startMs = Math.floor(fromMs / bucketMs) * bucketMs;
  const times = bucketTimes(startMs, toMs, bucketMs);

  return {
    times,
    lines: histories.map(({ venue, points }) => ({ venue, values: bucketValues(points, startMs, bucketMs, times.length) })),
  };
}
