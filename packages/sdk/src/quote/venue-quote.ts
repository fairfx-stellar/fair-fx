import {
  formatDecimalAmount,
  measuredShortfallBps,
  QuoteStatus,
  rateLeg,
  type Quote,
  type ReferenceReading,
  type SwapAssets,
  type VenueId,
} from '@fair-fx/core';
import type { VenueQuote } from './quote.types.ts';

/**
 * How `venue` answered a swap of `amountIn` from `assets.input` to `assets.output`. The shortfall is
 * measured against `references`, or left out when they are `null`, not usable to compare with.
 */
export function venueQuote(
  venue: VenueId,
  quote: Quote,
  assets: SwapAssets,
  amountIn: bigint,
  references: readonly ReferenceReading[] | null,
): VenueQuote {
  if (quote.status !== QuoteStatus.Ok) {
    return { venue, quote, amountOut: null, shortfallBps: null };
  }

  const input = references === null ? null : rateLeg(assets.input, references);
  const output = references === null ? null : rateLeg(assets.output, references);

  return {
    venue,
    quote,
    amountOut: formatDecimalAmount(quote.amountOut, assets.output.decimals),
    shortfallBps:
      input === null || output === null ? null : measuredShortfallBps(amountIn, quote.amountOut, input, output),
  };
}
