import { formatDecimalAmount } from '@fair-fx/core';

/** A stored amount, text in the smallest unit of a token with `decimals` decimals, in whole units. */
export function wholeUnits(amount: string, decimals: number): string {
  return formatDecimalAmount(BigInt(amount), decimals);
}
