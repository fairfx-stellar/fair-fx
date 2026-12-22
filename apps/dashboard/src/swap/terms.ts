import { floorOut, formatDecimalAmount, GuardRefusal, type GuardPolicy } from '@fair-fx/core';
import { DEFAULT_LIMIT_BPS } from '../display/index.ts';
import { unitsOf } from './amount.ts';
import type { Reading, Terms } from './swap.types.ts';

/** The refusals that say nothing against the FX rate: with it and the limit the floor is still known. */
const STILL_JUDGED: readonly GuardRefusal[] = [GuardRefusal.MarketClosed, GuardRefusal.AmountOutOfRange];
const NO_RATE: readonly GuardRefusal[] = [GuardRefusal.OracleStale, GuardRefusal.OracleMissing, GuardRefusal.OracleInvalid];

/** The least a swap worth `fair` may pay under `limitBps`, by the math of the guard. */
export function floorOf(fair: string, limitBps: number, decimals: number): string {
  return formatDecimalAmount(floorOut(unitsOf(fair, decimals), BigInt(limitBps)), decimals);
}

/**
 * What the swap is held to: the FX value and the floor as the guard gave them. Where it gave none because the
 * market is closed or the amount is too large, and without a wallet, the floor is worked out from the FX rate,
 * to show it: such a swap cannot be signed.
 */
export function termsOf({ report, floor }: Reading, policy: GuardPolicy | null | undefined): Terms {
  if (floor !== null && 'floor' in floor) {
    return { fair: floor.floor.refOut, floor: floor.floor.floor, limitBps: floor.floor.limitBps };
  }

  const limitBps = policy?.maxShortfallBps ?? DEFAULT_LIMIT_BPS;
  const fair = floor !== null && NO_RATE.includes(floor.refusal) ? null : report.fxAmountOut;
  const shown = fair !== null && (floor === null || STILL_JUDGED.includes(floor.refusal));

  return { fair, floor: shown ? floorOf(fair, limitBps, report.output.decimals) : null, limitBps };
}
