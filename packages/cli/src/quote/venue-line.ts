import { QuoteStatus, type PinnedAsset, type VenueQuote } from '@fair-fx/sdk';
import { fxComparisonText } from './fx-comparison-text.ts';
import { VENUE_COLUMN_WIDTH } from './quote.constants.ts';

/** One line for how a venue answered: what it pays in `output` and how that compares with the FX rate. */
export function venueLine(venue: VenueQuote, output: PinnedAsset): string {
  const name = venue.venue.padEnd(VENUE_COLUMN_WIDTH);
  const { quote } = venue;
  if (quote.status === QuoteStatus.NoRoute) {
    return `${name}no route (${quote.cause})`;
  }

  if (quote.status === QuoteStatus.Error) {
    return `${name}error (${quote.cause}): ${quote.reason}`;
  }

  return `${name}${venue.amountOut} ${output.code}  ${fxComparisonText(venue, output.code)}`;
}
