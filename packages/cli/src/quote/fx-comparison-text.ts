import { FxComparison, type VenueQuote } from '@fair-fx/sdk';
import { fxDifference } from './fx-difference.ts';

/** How `venue`'s price, in the token `code`, compares with the FX rate, or why it was not compared. */
export function fxComparisonText(venue: VenueQuote, code: string): string {
  if (venue.shortfallBps !== null && venue.shortfallAmount !== null) {
    return fxDifference(venue.shortfallBps, venue.shortfallAmount, code);
  }

  return venue.comparison === FxComparison.NotMeasurable ? 'too small to compare with the FX rate' : 'no FX rate to compare with';
}
