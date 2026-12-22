import { GuardMode, VenueId } from '@fair-fx/core';

/** How the floor holds at `venue`: the guard contract wraps the swap (A), or the payment carries it as its minimum (B). */
export function wayOf(venue: VenueId): GuardMode {
  return venue === VenueId.Sdex ? GuardMode.B : GuardMode.A;
}
