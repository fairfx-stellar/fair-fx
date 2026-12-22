import type { ApiPair, RatesReference } from '@fair-fx/api-schema';
import { type Direction, formatDecimalAmount, parseDecimalAmount, type PinnedAsset, type RateLeg, refOut, swapAssets } from '@fair-fx/core';
import { PRICE_DECIMALS } from './display.constants.ts';

/** One token at the FX rate: the currency the feed priced at its price, USD at 1. */
export function legOf(asset: PinnedAsset, reference: RatesReference): RateLeg {
  const usd = asset.fiat === reference.symbol ? reference.rate : '1';

  return { price: parseDecimalAmount(usd, PRICE_DECIMALS) ?? 0n, decimals: asset.decimals };
}

/**
 * What `amount` is worth in the output token at the FX rate, the amount every venue is compared with, by
 * the same math the collector judges a quote with. `null` when the run read no price.
 */
export function fxAmount(pair: ApiPair, direction: Direction, amount: string, reference: RatesReference | null): string | null {
  const { input, output } = swapAssets({ id: pair.pair, base: pair.base, quote: pair.quote }, direction);
  const paid = parseDecimalAmount(amount, input.decimals);
  if (reference === null || paid === null) {
    return null;
  }

  return formatDecimalAmount(refOut(paid, legOf(input, reference), legOf(output, reference)), output.decimals);
}
