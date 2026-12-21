import { formatAmount } from './format.ts';
import { percentOf } from './shortfall.ts';

/**
 * The safe size of one venue as a sentence that says it is a sampled rung: "Up to 10,000 USDC stayed
 * within 1%". A venue whose smallest rung was already over the limit: "Not even 100 USDC".
 */
export function safeSizeWords(safeSize: string, smallest: string, token: string, limitBps: number): string {
  const within = `stayed within ${percentOf(limitBps)}`;

  return safeSize === '0' ? `Not even ${formatAmount(smallest)} ${token} ${within}` : `Up to ${formatAmount(safeSize)} ${token} ${within}`;
}

/** The safe size as the short fact at the end of a row: "10,000", or "None". */
export function safeSizeFact(safeSize: string): string {
  return safeSize === '0' ? 'None' : formatAmount(safeSize, 0);
}
