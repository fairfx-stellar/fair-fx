import { baseReference, type QuoteReport } from '@fair-fx/sdk';
import { referenceLine } from './reference-line.ts';
import { venueLine } from './venue-line.ts';

/**
 * What `fairfx quote` prints for `report`: the swap, the price of each currency other than the feed's
 * base with the state it was judged in, then one line per venue.
 */
export function quoteLines(report: QuoteReport): string[] {
  const base = baseReference().fiat;
  const swap = `${report.pair.id} ${report.direction}, ${report.amountIn} ${report.input.code} to ${report.output.code}`;
  const references = report.references
    .filter((reading) => reading.fiat !== base)
    .map((reading) => referenceLine(reading, base, report.ledger));

  return [
    swap,
    ...references,
    `Reference state: ${report.referenceState}`,
    ...report.venues.map((venue) => venueLine(venue, report.output)),
  ];
}
