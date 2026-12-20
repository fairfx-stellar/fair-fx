import { ladderAmounts } from '@fair-fx/core';
import type { RequestedSwap, Rung } from './request.types.ts';

/** Every size of `ladder` for `swap`, smallest first. */
export function rungsOf(ladder: readonly bigint[], swap: RequestedSwap): Rung[] {
  return ladderAmounts(ladder, swap.planned.pair, swap.direction).map((amountIn, index) => ({
    units: ladder[index] ?? 0n,
    amountIn,
  }));
}
