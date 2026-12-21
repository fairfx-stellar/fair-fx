import type { HistoryPoint } from '@fair-fx/api-schema';
import { QuoteStatus, ReferenceState } from '@fair-fx/core';

/** A run that can be judged: quoted, against an FX rate that was there. */
export function judgedShortfall(point: HistoryPoint): number | null {
  const known = point.reference_state !== ReferenceState.Unknown;

  return point.status === QuoteStatus.Ok && known ? point.shortfall_bps : null;
}

/** The start of every bucket of `bucketMs` from `fromMs` up to `toMs`, ISO 8601. */
export function bucketTimes(fromMs: number, toMs: number, bucketMs: number): string[] {
  const times: string[] = [];
  for (let at = fromMs; at < toMs; at += bucketMs) {
    times.push(new Date(at).toISOString());
  }

  return times;
}

/**
 * Each bucket's mean, in basis points more than the FX rate, of the judged runs in it: `null` for a
 * bucket with none, so the line breaks where the venue gave no judged quote.
 */
export function bucketValues(points: readonly HistoryPoint[], fromMs: number, bucketMs: number, count: number): (number | null)[] {
  const sums = new Array<number>(count).fill(0);
  const counts = new Array<number>(count).fill(0);
  for (const point of points) {
    const shortfall = judgedShortfall(point);
    const at = Math.floor((Date.parse(point.run_time) - fromMs) / bucketMs);
    if (shortfall !== null && at >= 0 && at < count) {
      sums[at] -= shortfall;
      counts[at] += 1;
    }
  }

  return sums.map((sum, at) => (counts[at] === 0 ? null : sum / counts[at]));
}
