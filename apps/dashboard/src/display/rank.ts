import { QuoteStatus } from '@fair-fx/core';
import type { VenueRate } from '@fair-fx/api-schema';

/** The venue that pays the most for the size, and the one that pays the least. */
export interface BestAndWorst {
  readonly best: VenueRate;
  readonly worst: VenueRate;
}

/**
 * The venues that quoted the size, ranked by what they pay: the most is best. Ranked by the amount out,
 * so the ranking holds when the FX rate is unknown. None when no venue quoted it.
 */
export function bestAndWorst(venues: readonly VenueRate[]): BestAndWorst | undefined {
  const quoted = venues
    .filter((venue) => venue.status === QuoteStatus.Ok && venue.amount_out !== null)
    .toSorted((a, b) => Number(b.amount_out) - Number(a.amount_out));
  const [best] = quoted;
  const worst = quoted.at(-1);

  return best && worst ? { best, worst } : undefined;
}
