import { parseDecimalAmount, type PinnedAsset } from '@fair-fx/core';
import { RequestError } from './request.error.ts';

/** `amount` in whole units of `input`, in its smallest unit. Zero is accepted. Throws a RequestError unless it parses. */
export function requestMaxAmount(amount: string, input: PinnedAsset): bigint {
  const parsed = parseDecimalAmount(amount, input.decimals);
  if (parsed === null || parsed < 0n) {
    throw new RequestError(`max amount ${amount} is not a number of ${input.code} of zero or more`);
  }

  return parsed;
}
