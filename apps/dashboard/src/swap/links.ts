import type { Direction, VenueId } from '@fair-fx/core';

/** Where every swap of this browser is kept. */
export const ACTIVITY_HREF = '/activity';

/** Where a limit is set for the swap, and what brings the person back to it. */
export function limitHref(direction: Direction, amount: string | null): string {
  const query = new URLSearchParams({ direction, ...(amount === null ? {} : { amount }), from: 'swap' });

  return `/limits/set?${query}`;
}

/** The page with a swap filled in. */
export function swapHref(direction: Direction, amount: string | null, venue: VenueId | null): string {
  const query = new URLSearchParams({ direction, ...(amount === null ? {} : { amount }), ...(venue === null ? {} : { venue }) });

  return `/swap?${query}`;
}
