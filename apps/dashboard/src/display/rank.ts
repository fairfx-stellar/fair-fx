import { QuoteStatus } from '@fair-fx/core';
import type { VenueRate } from '@fair-fx/api-schema';

/**
 * The venue that pays the most for the size, by the amount out, so it is known when the FX rate is not.
 * `undefined` when no venue quoted the size.
 */
export function bestOf(venues: readonly VenueRate[]): VenueRate | undefined {
  return venues
    .filter((venue) => venue.status === QuoteStatus.Ok && venue.amount_out !== null)
    .toSorted((a, b) => Number(b.amount_out) - Number(a.amount_out))[0];
}
