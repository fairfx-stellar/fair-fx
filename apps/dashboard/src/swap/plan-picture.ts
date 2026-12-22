import { shortfallBps } from '@fair-fx/core';
import { unitsOf } from './amount.ts';
import { type Offer, OfferState, type SwapPlan, type Terms } from './swap.types.ts';

/** What the picture shows of one swap: its venue alone, at what it pays or did pay. */
export function pictureOf({ venue, output, limitBps }: SwapPlan, { pays, fair, floor }: { readonly pays: string; readonly fair: string; readonly floor: string }): {
  readonly terms: Terms;
  readonly offers: readonly Offer[];
} {
  const [paid, worth, least] = [pays, fair, floor].map((amount) => unitsOf(amount, output.decimals)) as [bigint, bigint, bigint];

  return {
    terms: { fair, floor, limitBps },
    offers: [{ venue, pays, gapBps: Number(shortfallBps(worth, paid)), state: paid < least ? OfferState.UnderFloor : OfferState.Good }],
  };
}
