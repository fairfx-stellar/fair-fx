import { BPS_PER_PERCENT } from './quote.constants.ts';

/** `shortfallBps` as a percent above or below the FX rate: `-60n` is `0.60% above the FX rate`. */
export function percentFromFx(shortfallBps: bigint): string {
  if (shortfallBps === 0n) {
    return 'at the FX rate';
  }

  const bps = shortfallBps < 0n ? -shortfallBps : shortfallBps;
  const percent = `${bps / BPS_PER_PERCENT}.${(bps % BPS_PER_PERCENT).toString().padStart(2, '0')}%`;

  return `${percent} ${shortfallBps < 0n ? 'above' : 'below'} the FX rate`;
}
