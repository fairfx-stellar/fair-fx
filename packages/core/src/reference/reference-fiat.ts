import type { Fiat } from '../asset/index.ts';
import type { Pair } from '../pair/index.ts';
import { ConfigError } from '../shared/index.ts';
import { REFERENCE_BASE } from './reference.constants.ts';

/**
 * The currency whose feed price a quote of `pair` is compared with: the pair's one currency other than
 * USD, the feed's base. Throws a ConfigError for a pair with no such currency, or with two of them.
 */
export function referenceFiat(pair: Pair): Fiat {
  const priced = [...new Set([pair.base.fiat, pair.quote.fiat])].filter((fiat) => fiat !== REFERENCE_BASE);
  const [fiat] = priced;
  if (priced.length !== 1 || fiat === undefined) {
    throw new ConfigError(`pair ${pair.id} must have exactly one currency other than ${REFERENCE_BASE}`);
  }

  return fiat;
}
