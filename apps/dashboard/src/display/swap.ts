import { Direction } from '@fair-fx/core';
import type { ApiPair } from '@fair-fx/api-schema';
import type { PairCodes } from './display.types.ts';

/** The codes of what is paid and what comes back, for one direction of `pair`. */
export interface SwapTokens {
  readonly input: string;
  readonly output: string;
}

/** What is paid and what comes back: base to quote pays the base token. */
export function swapTokens(pair: PairCodes, direction: Direction): SwapTokens {
  return direction === Direction.BaseToQuote
    ? { input: pair.base.code, output: pair.quote.code }
    : { input: pair.quote.code, output: pair.base.code };
}

/** The direction as a reader says it: "USDC to EURC". */
export function directionWords(pair: PairCodes, direction: Direction): string {
  const { input, output } = swapTokens(pair, direction);

  return `${input} to ${output}`;
}

/** The pair in an address: "USDC/EURC" is "usdc-eurc". */
export function pairSlug(pair: string): string {
  return pair.replace('/', '-').toLowerCase();
}

/** The pair of `pairs` that `slug` names, if any. */
export function pairOfSlug(pairs: readonly ApiPair[], slug: string): ApiPair | undefined {
  return pairs.find((pair) => pairSlug(pair.pair) === slug);
}
