import { parseDecimalAmount, type PinnedAsset } from '@fair-fx/core';
import { RequestError } from './request.error.ts';

/** `amount` in whole units of `input`, in its smallest unit. Throws a RequestError unless it is above zero. */
export function requestAmount(amount: string, input: PinnedAsset): bigint {
  const parsed = parseDecimalAmount(amount, input.decimals);
  if (parsed === null || parsed <= 0n) {
    throw new RequestError(`amount ${amount} is not a number of ${input.code} above zero`);
  }

  return parsed;
}
