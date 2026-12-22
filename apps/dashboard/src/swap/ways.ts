import type { GuardPolicy, VenueId } from '@fair-fx/sdk';
import { FIRST_LADDER, shortfallWords, venueName } from '../display/index.ts';
import { exact, money } from './figures.ts';
import { offersOf } from './offers.ts';
import { type Offer, OfferState, type Reading, type SwapPlan } from './swap.types.ts';
import { termsOf } from './terms.ts';

/** How many smaller sizes are tried, the largest first. */
const SMALLER = 3;

/** A swap that would go through now, in the place of one that did not. */
export interface Way {
  readonly amount: string;
  readonly venue: VenueId;
  readonly pays: string;
  readonly gapBps: number;
}

/** The sizes under `amount` worth asking for, the largest first. */
export function smallerThan(amount: string): readonly string[] {
  return FIRST_LADDER.filter((size) => Number(size) < Number(amount)).toReversed().slice(0, SMALLER);
}

/** The offers of `reading` the guard would let through now. */
export function goodOffers(reading: Reading, policy: GuardPolicy | null): readonly Offer[] {
  const passes = reading.floor !== null && 'floor' in reading.floor;

  return passes ? offersOf(reading, termsOf(reading, policy), policy).filter(({ state }) => state === OfferState.Good) : [];
}

/** At most one way at the same amount, and one smaller on the same venue. `readings` start with the same amount. */
export function waysOf({ amount, venue }: Pick<SwapPlan, 'amount' | 'venue'>, readings: readonly (Reading | null)[], policy: GuardPolicy | null): readonly Way[] {
  const sizes = [amount, ...smallerThan(amount)];
  const all = readings.flatMap((reading, at) => {
    const offers = reading === null ? [] : goodOffers(reading, policy);

    return offers.flatMap((offer) => (offer.pays === null || offer.gapBps === null ? [] : [{ amount: sizes[at] ?? amount, venue: offer.venue, pays: offer.pays, gapBps: offer.gapBps }]));
  });
  const [same] = all.filter((way) => way.amount === amount).toSorted((a, b) => a.gapBps - b.gapBps);
  const smaller = all.find((way) => way.amount !== amount && way.venue === venue);

  return [same, smaller].filter((way) => way !== undefined);
}

export function wayTitle({ amount, venue }: Way, code: string): string {
  return `Swap ${exact(amount)} ${code} on ${venueName(venue)}`;
}

export function wayText({ pays, gapBps }: Way, code: string): string {
  return `Pays ${money(pays)} ${code}, ${shortfallWords(gapBps)}`;
}
