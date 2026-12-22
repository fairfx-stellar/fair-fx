import { QuoteStatus } from '@fair-fx/core';
import { PairState, Verdict } from './display.types.ts';

/**
 * What a quote says against `limitBps`. A pair that is unknown judges nothing: a quote without a recent
 * FX rate looks fair or unfair by chance.
 */
export function verdictOf(status: QuoteStatus, shortfallBps: number | null, limitBps: number, pair: PairState): Verdict {
  if (status === QuoteStatus.NoRoute) {
    return Verdict.NoRoute;
  }

  if (status === QuoteStatus.Error) {
    return Verdict.Failed;
  }

  if (pair === PairState.Unknown || shortfallBps === null) {
    return Verdict.Unknown;
  }

  return shortfallBps <= limitBps ? Verdict.Within : Verdict.Over;
}
