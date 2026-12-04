import { BPS_PER_PERCENT } from './quote.constants.ts';

/**
 * How a venue's pay compares with the FX rate, from the user's side: `-60n` bps and `"-0.5519139"`
 * EURC is `0.60% more (+0.5519139 EURC)`, a positive shortfall is `less` with a `-` amount.
 */
export function fxDifference(shortfallBps: bigint, shortfallAmount: string, code: string): string {
  if (shortfallBps === 0n) {
    return 'same as the FX rate';
  }

  const bps = shortfallBps < 0n ? -shortfallBps : shortfallBps;
  const percent = `${bps / BPS_PER_PERCENT}.${(bps % BPS_PER_PERCENT).toString().padStart(2, '0')}%`;
  const amount = shortfallAmount.replace(/^-/, '');

  return shortfallBps < 0n ? `${percent} more (+${amount} ${code})` : `${percent} less (-${amount} ${code})`;
}
