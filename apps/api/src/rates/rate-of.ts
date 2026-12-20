import { RATE_DECIMALS } from '@fair-fx/api-schema';
import { formatDecimalAmount, type SwapAssets } from '@fair-fx/core';

/**
 * What a swap of `amountIn` for `amountOut` pays per unit: whole units of the output token for one
 * whole unit of the input token, cut to 7 decimals. Both amounts are in the smallest unit of their token.
 */
export function rateOf(amountIn: bigint, amountOut: bigint, assets: SwapAssets): string {
  const scaledOut = amountOut * 10n ** BigInt(assets.input.decimals + RATE_DECIMALS);
  const scaledIn = amountIn * 10n ** BigInt(assets.output.decimals);

  return formatDecimalAmount(scaledOut / scaledIn, RATE_DECIMALS);
}
