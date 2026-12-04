import { rateLeg, RateMathError, refOut, type ReferenceReading, type SwapAssets } from '@fair-fx/core';
import { FxComparison, type FxAmount } from './quote.types.ts';

/**
 * What `amountIn` of `assets.input` is worth in `assets.output` at the prices of `references`, or why
 * it is not: `references` is `null` (not usable) or lacks a price, or the amount is too small to price.
 */
export function fxAmount(amountIn: bigint, assets: SwapAssets, references: readonly ReferenceReading[] | null): FxAmount {
  const input = references === null ? null : rateLeg(assets.input, references);
  const output = references === null ? null : rateLeg(assets.output, references);
  if (input === null || output === null) {
    return { missing: FxComparison.NoReference };
  }

  try {
    const amount = refOut(amountIn, input, output);

    return amount > 0n ? { amount } : { missing: FxComparison.NotMeasurable };
  } catch (error) {
    if (error instanceof RateMathError) {
      return { missing: FxComparison.NotMeasurable };
    }

    throw error;
  }
}
