import { formatDecimalAmount, QuoteStatus, shortfallBps, type Quote, type VenueId } from '@fair-fx/core';
import { FxComparison, type FxAmount, type VenueQuote } from './quote.types.ts';
import { signedAmount } from './signed-amount.ts';

/**
 * How `venue` answered, paying in a token of `decimals`, compared with `fx`, what the amount in is
 * worth at the FX rate. A venue with no price, or an `fx` that is missing, gets no shortfall.
 */
export function venueQuote(venue: VenueId, quote: Quote, decimals: number, fx: FxAmount): VenueQuote {
  if (quote.status !== QuoteStatus.Ok) {
    return { venue, quote, amountOut: null, comparison: FxComparison.NoQuote, shortfallBps: null, shortfallAmount: null };
  }

  const amountOut = formatDecimalAmount(quote.amountOut, decimals);
  if ('missing' in fx) {
    return { venue, quote, amountOut, comparison: fx.missing, shortfallBps: null, shortfallAmount: null };
  }

  return {
    venue,
    quote,
    amountOut,
    comparison: FxComparison.Measured,
    shortfallBps: shortfallBps(fx.amount, quote.amountOut),
    shortfallAmount: signedAmount(fx.amount - quote.amountOut, decimals),
  };
}
