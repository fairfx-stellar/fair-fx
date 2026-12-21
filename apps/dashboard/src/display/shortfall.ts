import { BPS_PER_PERCENT } from './display.constants.ts';

/** A limit in basis points as a percentage a person reads: 100 is 1%, 50 is 0.5%. The sign is left out. */
export function percentOf(bps: number): string {
  return `${Number((Math.abs(bps) / BPS_PER_PERCENT).toFixed(2))}%`;
}

/** A measured shortfall as a percentage, always with both decimals, so a column lines up: 30 is 0.30%. */
export function measuredPercent(bps: number): string {
  return `${(Math.abs(bps) / BPS_PER_PERCENT).toFixed(2)}%`;
}

/**
 * How a venue's pay compares with the FX rate, in words: "1.88% less than the FX rate". A positive
 * shortfall pays less, a negative one more. A signed number in basis points confuses most readers.
 */
export function shortfallWords(bps: number): string {
  if (bps === 0) {
    return 'the same as the FX rate';
  }

  return `${measuredPercent(bps)} ${bps > 0 ? 'less' : 'more'} than the FX rate`;
}

/** The same, short enough for a table cell: "1.88% less". */
export function shortShortfall(bps: number): string {
  if (bps === 0) {
    return 'Same';
  }

  return `${measuredPercent(bps)} ${bps > 0 ? 'less' : 'more'}`;
}

/** The exact value for a reader who wants it, on hover: "188 bps less". */
export function shortfallBpsWords(bps: number): string {
  return `${Math.abs(bps)} bps ${bps >= 0 ? 'less' : 'more'}`;
}
