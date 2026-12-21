import type { HistoryPoint } from '@fair-fx/api-schema';
import { QuoteStatus } from '@fair-fx/core';
import { judgedShortfall } from './buckets.ts';
import type { VenueSummary } from './history.types.ts';

/** The middle of `sorted`, ascending: the lower of the two middles for an even count. */
export function medianOf(sorted: readonly number[]): number | null {
  return sorted.length === 0 ? null : (sorted[Math.floor((sorted.length - 1) / 2)] ?? null);
}

/** How `venue` did over its runs, judged at `limitBps`. */
export function summarize(venue: string, points: readonly HistoryPoint[], limitBps: number): VenueSummary {
  const shortfalls = points
    .map(judgedShortfall)
    .filter((shortfall) => shortfall !== null)
    .toSorted((a, b) => a - b);

  return {
    venue,
    runs: points.length,
    within: shortfalls.filter((shortfall) => shortfall <= limitBps).length,
    judged: shortfalls.length,
    unquoted: points.filter((point) => point.status !== QuoteStatus.Ok).length,
    median: medianOf(shortfalls),
    worst: shortfalls.at(-1) ?? null,
  };
}
