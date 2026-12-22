import { ClosedHoursKind } from '@fair-fx/core';
import type { LimitTerms } from './limits.types.ts';

/** What the latest Mainnet run says of each venue, for the picture beside the form. */
export interface LatestRun {
  readonly ladder: readonly string[];
  /** How much less each venue pays than the FX rate at each rung, in basis points. */
  readonly rows: readonly { readonly venue: string; readonly gaps: readonly (number | null)[] }[];
  /** Whether the run can be judged: it is recent and had an FX rate. */
  readonly judged: boolean;
  /** Whether the FX market was closed when it was measured. */
  readonly closed: boolean;
}

/** The limit in force, in basis points. `null` while every swap is refused: closed hours, or nothing may be paid. */
export function limitInForce({ limitBps, closedHours }: Pick<LimitTerms, 'limitBps' | 'closedHours'>, closed: boolean): number | null {
  if (!closed || closedHours.kind === ClosedHoursKind.None) {
    return limitBps;
  }

  return closedHours.kind === ClosedHoursKind.Limit ? closedHours.maxShortfallBps : null;
}

/**
 * How many rungs of the ladder a venue takes inside `limitBps` and `most`, each smaller one passing too, as
 * the API counts a safe size. Only the rungs were quoted, so nothing is said of a size between them.
 */
export function rungsLetThrough(gaps: readonly (number | null)[], ladder: readonly string[], limitBps: number | null, most: string): number {
  const stopped = ladder.findIndex((rung, at) => {
    const gap = gaps[at] ?? null;

    return limitBps === null || gap === null || gap > limitBps || Number(rung) > Number(most);
  });

  return stopped === -1 ? ladder.length : stopped;
}

/** The percent between two lines of the picture, in basis points: the smallest whose four lines reach the limit. */
export function stepFor(limitBps: number): number {
  const STEPS = [100, 250, 500, 1000, 2500];

  return STEPS.find((step) => limitBps <= 4 * step) ?? STEPS[STEPS.length - 1];
}
