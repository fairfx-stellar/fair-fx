import { formatDecimalAmount, GuardMode, type VenueId } from '@fair-fx/core';
import { BASE_FEE } from '@stellar/stellar-sdk';
import { exact } from './figures.ts';
import { XLM_DECIMALS } from './swap.constants.ts';
import { wayOf } from './way.ts';

/** The network fee before there is a transaction. That of a contract call is only known when it is built. */
export function feeWords(venue: VenueId): string {
  return wayOf(venue) === GuardMode.B ? `${exact(formatDecimalAmount(BigInt(BASE_FEE), XLM_DECIMALS))} XLM` : 'Shown when you sign';
}
