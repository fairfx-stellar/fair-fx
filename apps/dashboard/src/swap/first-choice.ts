import type { VenueId } from '@fair-fx/core';
import { directionParam, firstValue } from '../view/params.ts';
import { amountOf, typedAmount } from './amount.ts';
import { FIRST_AMOUNT, NOT_YET, VENUES } from './swap.constants.ts';
import type { FirstChoice } from './use-swap-form.ts';

/** Of both tokens of the pair, as of every classic asset. */
const TOKEN_DECIMALS = 7;

/** The venue in the address, `null` unless it names one that a swap can go through. */
export function venueParam(value: string | string[] | undefined): VenueId | null {
  return VENUES.find((venue) => venue === firstValue(value) && !NOT_YET.includes(venue)) ?? null;
}

/** What the page opens with: what its address asks for, else a common swap. */
export function firstChoice(query: Record<string, string | string[] | undefined>): FirstChoice {
  return {
    direction: directionParam(query['direction']),
    typed: amountOf(typedAmount(firstValue(query['amount']) ?? '', '', TOKEN_DECIMALS)) ?? FIRST_AMOUNT,
    venue: venueParam(query['venue']),
  };
}
