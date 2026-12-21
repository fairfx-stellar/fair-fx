import { formatAmount } from './format.ts';
import { percentOf } from './shortfall.ts';

/**
 * The safe size of one venue as a sentence that says its time and that it is a sampled rung: "Up to
 * 10,000 USDC stayed within 1% at 04:21 UTC". A venue whose smallest rung failed: "Not even 100 USDC".
 */
export function safeSizeWords(safeSize: string, smallest: string, token: string, limitBps: number, time: string): string {
  const within = `stayed within ${percentOf(limitBps)} at ${time}`;

  return safeSize === '0'
    ? `Not even ${formatAmount(smallest)} ${token} ${within}`
    : `Up to ${formatAmount(safeSize)} ${token} ${within}`;
}
