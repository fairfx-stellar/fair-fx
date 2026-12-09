import { baseReference, type QuoteReport } from '@fair-fx/sdk';
import { referenceLine } from './reference-line.ts';
import { venueLine } from './venue-line.ts';

/**
 * What `fairfx quote` prints for `report`: the swap, the price of each currency other than the feed's
 * base with the state it was judged in, what the amount is worth at the FX rate, one line per venue,
 * then what the comparison assumes.
 */
export function quoteLines(report: QuoteReport): string[] {
  const base = baseReference().fiat;
  const { input, output } = report;
  const swap = `${report.pair.id} ${report.direction}, ${report.amountIn} ${input.code} to ${output.code}`;
  const references = report.references
    .filter((reading) => reading.fiat !== base)
    .map((reading) => referenceLine(reading, base, report.ledger));

  const atFxRate = report.fxAmountOut === null ? [] : [`At the FX rate: ${report.fxAmountOut} ${output.code}`];

  return [
    swap,
    ...references,
    `Reference state: ${report.referenceState}`,
    ...atFxRate,
    ...report.venues.map((venue) => venueLine(venue, output)),
    `Quotes, not executed trades. Assumes 1 ${input.code} = 1 ${input.fiat} and 1 ${output.code} = 1 ${output.fiat}.`,
  ];
}
