import { formatDecimalAmount } from '@fair-fx/core';

/** `amount` smallest units in whole units with `decimals` places, led by `-` when negative. */
export function signedAmount(amount: bigint, decimals: number): string {
  return amount < 0n ? `-${formatDecimalAmount(-amount, decimals)}` : formatDecimalAmount(amount, decimals);
}
