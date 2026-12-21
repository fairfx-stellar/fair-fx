import { QuoteStatus } from '@fair-fx/core';
import { percentOf } from './shortfall.ts';
import { PairState, Verdict, type Tone } from './display.types.ts';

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

/** The colour follows the limit the reader picked, not a fixed scale: a fair rate depends on the app. */
export function toneOf(verdict: Verdict): Tone {
  switch (verdict) {
    case Verdict.Within:
      return 'good';
    case Verdict.Over:
      return 'bad';
    case Verdict.Failed:
      return 'warning';
    default:
      return 'quiet';
  }
}

/** The verdict in one or two words: "Within 1%", "No route". */
export function verdictWords(verdict: Verdict, limitBps: number): string {
  switch (verdict) {
    case Verdict.Within:
      return `Within ${percentOf(limitBps)}`;
    case Verdict.Over:
      return `Over ${percentOf(limitBps)}`;
    case Verdict.NoRoute:
      return 'No route';
    case Verdict.Failed:
      return 'Failed';
    default:
      return 'Not judged';
  }
}
