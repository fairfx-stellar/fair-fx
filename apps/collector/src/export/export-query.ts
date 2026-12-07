import { baseReference, ConfigError, ReferenceSource, type Pair } from '@fair-fx/core';
import type { ExportQuery } from '@fair-fx/db/reads';
import type { ExportArgs } from './export.types.ts';

/**
 * What to read for `args`, from the configured `pairs`. Each quote is shown with the Reflector fiat
 * price of the pair's one currency other than USD, the feed's base. Throws a ConfigError for a pair
 * that is not configured, or one with no such currency or two of them.
 */
export function exportQuery(pairs: readonly Pair[], args: ExportArgs): ExportQuery {
  const pair = pairs.find((candidate) => candidate.id === args.pair);
  if (pair === undefined) {
    throw new ConfigError(`export: pair ${args.pair} is not in pairs.json (${pairs.map((p) => p.id).join(', ')})`);
  }

  const base = baseReference().fiat;
  const priced = [...new Set([pair.base.fiat, pair.quote.fiat])].filter((fiat) => fiat !== base);
  const [referenceSymbol] = priced;
  if (priced.length !== 1 || referenceSymbol === undefined) {
    throw new ConfigError(`export: pair ${pair.id} must have exactly one currency other than ${base}`);
  }

  return {
    pair: pair.id,
    referenceSource: ReferenceSource.ReflectorFx,
    referenceSymbol,
    from: args.from,
    to: args.to,
  };
}
