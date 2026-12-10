import { QuoteStatus, type Quote } from '@fair-fx/core';
import { QUOTE_LEDGERS_PAST_OFFER, type SentOffer } from '../run/index.ts';

/**
 * Whether `quote` pays exactly `amountOut` and comes from a ledger far enough past the one that applied
 * `offer` that every Horizon backend has the offer too. A quote that does not say its ledger is not trusted.
 */
export function showsOffer(quote: Quote<unknown>, amountOut: bigint, offer: SentOffer): boolean {
  return (
    quote.status === QuoteStatus.Ok &&
    quote.amountOut === amountOut &&
    quote.ledger !== null &&
    quote.ledger >= offer.ledger + QUOTE_LEDGERS_PAST_OFFER
  );
}
