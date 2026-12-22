import type { VenueRate } from '@fair-fx/api-schema';
import { type PairState, shortShortfall, Verdict, verdictOf } from '../display/index.ts';

/** How a quote compares with the FX rate, in the words of every page: "0.46% less", or why it says nothing. */
export function gapWords(rate: VenueRate, limitBps: number, pair: PairState): string {
  switch (verdictOf(rate.status, rate.shortfall_bps, limitBps, pair)) {
    case Verdict.NoRoute:
      return 'No route';
    case Verdict.Failed:
      return 'Failed';
    case Verdict.Unknown:
      return 'Not judged';
    default:
      return shortShortfall(rate.shortfall_bps ?? 0);
  }
}
