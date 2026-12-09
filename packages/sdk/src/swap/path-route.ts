import { formatDecimalAmount, QuoteStatus, type Quote, type QuoteOk, type VenueId } from '@fair-fx/core';
import type { SdexRoute } from '@fair-fx/venues';
import type { GuardSubject } from '../guard/index.ts';
import { NoQuoteError } from './swap.error.ts';

/** `quote` when the venue has a way to make the swap. Throws a NoQuoteError naming the swap otherwise. */
export function pathRoute(quote: Quote<SdexRoute>, venue: VenueId, subject: GuardSubject, amountIn: bigint): QuoteOk<SdexRoute> {
  if (quote.status === QuoteStatus.Ok) {
    return quote;
  }

  const swap = `${formatDecimalAmount(amountIn, subject.input.decimals)} ${subject.input.code} to ${subject.output.code}`;
  throw new NoQuoteError(
    quote.status === QuoteStatus.NoRoute
      ? `${venue} has no route for ${swap}: ${quote.cause}`
      : `${venue} gave no quote for ${swap}: ${quote.cause}, ${quote.reason}`,
  );
}
