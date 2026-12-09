import { floorOut, type GuardEvaluation } from '@fair-fx/core';
import { pricingText } from './case-text.ts';
import type { ExpectedLimit } from './closed-hours.types.ts';

/**
 * What is wrong with how the guard priced the case, against `limit`: whether it took the market as
 * closed, and the floor that limit gives of the evaluation's own reference. `undefined` when both match.
 */
export function mispricing(evaluation: GuardEvaluation, limit: ExpectedLimit): string | undefined {
  const floor = floorOut(evaluation.refOut, BigInt(limit.maxShortfallBps));
  if (evaluation.marketClosed === limit.marketClosed && evaluation.floor === floor) {
    return undefined;
  }

  return `priced ${pricingText(evaluation.marketClosed, evaluation.floor)}, not ${pricingText(limit.marketClosed, floor)}`;
}
