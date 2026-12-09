import { GuardRefusal } from '@fair-fx/core';
import type { SwapOutcome } from '@fair-fx/sdk';
import { PathPaymentResult } from './matrix-case.types.ts';

/** What became of a Mode B swap, from the SDK's `outcome`, or `undefined` for a refusal other than `BelowFloor`. */
export function pathPaymentResultOf(outcome: SwapOutcome): PathPaymentResult | undefined {
  if ('swap' in outcome) {
    return PathPaymentResult.Paid;
  }

  if (outcome.refusal !== GuardRefusal.BelowFloor) {
    return undefined;
  }

  return outcome.sent === undefined ? PathPaymentResult.CheckRefused : PathPaymentResult.UnderDestMin;
}
