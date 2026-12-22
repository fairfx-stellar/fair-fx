import { GuardMode, QuoteStatus, shortfallBps, type VenueId } from '@fair-fx/core';
import type { GuardPolicy, VenueQuote } from '@fair-fx/sdk';
import { TESTNET } from '../chain/index.ts';
import { unitsOf } from './amount.ts';
import { NOT_YET, VENUES } from './swap.constants.ts';
import { type Offer, OfferState, type Reading, type Terms } from './swap.types.ts';
import { wayOf } from './way.ts';

/** The states a venue can be picked in, best first. */
const PICKED_FIRST: readonly OfferState[] = [OfferState.Good, OfferState.Unjudged, OfferState.UnderFloor];

/** Whether the limit lets the guard call `venue`. SDEX is paid without the contract, so no limit names it. */
export function isAllowed(venue: VenueId, policy: GuardPolicy | null | undefined): boolean {
  return wayOf(venue) === GuardMode.B || policy === null || policy === undefined || policy.venues.includes(TESTNET.soroswapRouter);
}

/** What `quote` is worth under `terms`. */
export function judgedOffer({ venue, quote, amountOut: pays }: VenueQuote, terms: Terms, allowed: boolean, decimals: number): Offer {
  if (pays === null) {
    return { venue, pays, gapBps: null, state: quote.status === QuoteStatus.NoRoute ? OfferState.NoRoute : OfferState.Failed };
  }

  const paid = unitsOf(pays, decimals);
  const fair = terms.fair === null ? 0n : unitsOf(terms.fair, decimals);
  const gapBps = fair === 0n ? null : Number(shortfallBps(fair, paid));
  if (!allowed) {
    return { venue, pays, gapBps, state: OfferState.Barred };
  }

  if (gapBps === null) {
    return { venue, pays, gapBps, state: OfferState.Unjudged };
  }

  const under = terms.floor !== null && paid < unitsOf(terms.floor, decimals);

  return { venue, pays, gapBps, state: under ? OfferState.UnderFloor : OfferState.Good };
}

/** Every venue in the order of the list, `Asked` while there is no answer. */
export function offersOf(reading: Reading | null, terms: Terms | null, policy: GuardPolicy | null | undefined): readonly Offer[] {
  return VENUES.map((venue) => {
    const quote = reading?.report.venues.find((candidate) => candidate.venue === venue);
    if (NOT_YET.includes(venue)) {
      return { venue, state: OfferState.NotYet, pays: null, gapBps: null };
    }

    if (reading === null || terms === null || quote === undefined) {
      return { venue, state: reading === null ? OfferState.Asked : OfferState.Failed, pays: null, gapBps: null };
    }

    return judgedOffer(quote, terms, isAllowed(venue, policy), reading.report.output.decimals);
  });
}

/** Whether a person can pick it. One under the floor can be looked at, not signed. */
export function isOpen(offer: Offer): boolean {
  return PICKED_FIRST.includes(offer.state);
}

/** The venue `chosen`, if it can be picked, else the one that pays the most over the floor, else the most at all. */
export function pickOf(offers: readonly Offer[], chosen: VenueId | null): Offer | null {
  const open = offers.filter(isOpen);
  const ranked = open.toSorted((a, b) => PICKED_FIRST.indexOf(a.state) - PICKED_FIRST.indexOf(b.state) || Number(b.pays) - Number(a.pays));

  return open.find(({ venue }) => venue === chosen) ?? ranked[0] ?? null;
}
