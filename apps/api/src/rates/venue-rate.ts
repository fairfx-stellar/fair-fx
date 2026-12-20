import type { VenueRate } from '@fair-fx/api-schema';
import { parseEnumValue, QuoteStatus, type SwapAssets } from '@fair-fx/core';
import type { LatestQuoteRow } from '@fair-fx/db/reads';
import { wholeUnits } from '../run/index.ts';
import { rateOf } from './rate-of.ts';

/** What one venue answered, as the API writes it. A quote with no amount keeps its status and its cause. */
export function venueRate(quote: LatestQuoteRow, assets: SwapAssets): VenueRate {
  const { amount_out: amountOut } = quote;

  return {
    venue: quote.venue,
    status: parseEnumValue(QuoteStatus, quote.status, 'status'),
    cause: quote.cause,
    amount_out: amountOut === null ? null : wholeUnits(amountOut, assets.output.decimals),
    rate: amountOut === null ? null : rateOf(BigInt(quote.amount_in), BigInt(amountOut), assets),
    shortfall_bps: quote.shortfall_bps,
  };
}
