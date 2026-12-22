import type { HistoryPoint } from '@fair-fx/api-schema';
import { ReferenceState } from '@fair-fx/core';
import type { ClosedSpan } from './history.types.ts';

/**
 * The stretches of `points`, oldest first, whose runs were marked closed: from the first closed run up to
 * the next open one, or to the last closed run when none follows. Read from the runs, not from a calendar.
 */
export function closedSpans(points: readonly HistoryPoint[]): ClosedSpan[] {
  const spans: ClosedSpan[] = [];
  let from: number | null = null;
  let last = 0;
  for (const point of points) {
    const at = Date.parse(point.run_time);
    if (point.reference_state === ReferenceState.Closed) {
      from ??= at;
      last = at;
    } else if (from !== null) {
      spans.push({ fromMs: from, toMs: at });
      from = null;
    }
  }

  return from === null ? spans : [...spans, { fromMs: from, toMs: last }];
}
