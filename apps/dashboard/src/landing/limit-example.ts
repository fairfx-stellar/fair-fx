import type { RatesResponse, VenueRate } from '@fair-fx/api-schema';
import { floorOut, formatDecimalAmount, parseDecimalAmount } from '@fair-fx/core';
import { DEFAULT_LIMIT_BPS, fxAmount, PairState } from '../display/index.ts';
import { EXAMPLE_SIZE, SWAP_VENUES } from './landing.constants.ts';
import type { LandingNumbers } from './landing.types.ts';

/** One real quote held to a limit of 1%. */
export interface LimitExample {
  readonly rate: RatesResponse;
  readonly quote: VenueRate & { readonly amount_out: string; readonly shortfall_bps: number };
  readonly fair: string;
  /** The least the limit lets it pay. */
  readonly floor: string;
  readonly stopped: boolean;
}

/** The quotes of `rate` at venues a swap can go through, the one that pays the least first. */
export function swapQuotes(rate: RatesResponse): LimitExample['quote'][] {
  return rate.venues
    .flatMap((quote) => (quote.amount_out === null || quote.shortfall_bps === null || !SWAP_VENUES.includes(quote.venue) ? [] : [{ ...quote, amount_out: quote.amount_out, shortfall_bps: quote.shortfall_bps }]))
    .toSorted((a, b) => b.shortfall_bps - a.shortfall_bps);
}

/**
 * What a limit does with the quotes of the latest run: the first size from 5,000 up where a venue pays too
 * little, or 5,000 where none does. Nothing while a quote cannot be judged.
 */
export function limitExample({ state, rates, pair }: LandingNumbers): LimitExample | undefined {
  if (state === PairState.Unknown) {
    return undefined;
  }

  const from = rates.filter((rate) => Number(rate.amount) >= Number(EXAMPLE_SIZE));
  const rate = from.find((candidate) => (swapQuotes(candidate)[0]?.shortfall_bps ?? 0) > DEFAULT_LIMIT_BPS) ?? from[0];
  const quote = rate === undefined ? undefined : swapQuotes(rate)[0];
  const fair = rate === undefined ? null : fxAmount(pair, rate.direction, rate.amount, rate.reference);
  if (rate === undefined || quote === undefined || fair === null) {
    return undefined;
  }

  const { decimals } = pair.quote;
  const floor = floorOut(parseDecimalAmount(fair, decimals) ?? 0n, BigInt(DEFAULT_LIMIT_BPS));

  return { rate, quote, fair, floor: formatDecimalAmount(floor, decimals), stopped: quote.shortfall_bps > DEFAULT_LIMIT_BPS };
}
