import { GuardMode } from '@fair-fx/core';
import { shortShortfall } from '../display/index.ts';
import { type Offer, OfferState } from './swap.types.ts';
import { wayOf } from './way.ts';

/** Under the name of a venue: how the floor holds there, or why it cannot be picked. */
export function wayWords({ venue, state }: Offer): string {
  switch (state) {
    case OfferState.NotYet:
      return 'Not available for guarded swaps yet';
    case OfferState.Barred:
      return 'Your limit does not allow it';
    case OfferState.NoRoute:
      return 'Has no way to make this swap';
    case OfferState.Failed:
      return 'Did not answer. Asking again.';
    default:
      return wayOf(venue) === GuardMode.B ? 'Path payment with a minimum' : 'Through the fx_guard contract';
  }
}

/** How the pay compares with the FX rate: "0.46% less". */
export function gapWords({ gapBps }: Offer): string {
  return gapBps === null ? 'Not judged' : shortShortfall(gapBps);
}
