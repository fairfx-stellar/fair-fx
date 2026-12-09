import { formatDecimalAmount, shortfallBps, type GuardPolicy, type PinnedAsset, type SwapReceipt } from '@fair-fx/core';
import { guardFloorOf } from '../guard/index.ts';
import type { SwapDone } from './swap.types.ts';

/** `receipt` in whole units of the two tokens, with the limit `policy` put in force. */
export function swapDone(
  { result, transaction }: SwapReceipt,
  policy: GuardPolicy,
  tokens: { readonly input: PinnedAsset; readonly output: PinnedAsset },
): SwapDone {
  return {
    spent: formatDecimalAmount(result.spent, tokens.input.decimals),
    received: formatDecimalAmount(result.received, tokens.output.decimals),
    floor: guardFloorOf({ evaluation: result, policy }, tokens.output.decimals),
    shortfallBps: shortfallBps(result.refOut, result.received),
    transaction,
  };
}
