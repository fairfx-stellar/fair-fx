import { ConfigError, referenceFiat, ReferenceSource, type Pair } from '@fair-fx/core';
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

  return {
    pair: pair.id,
    referenceSource: ReferenceSource.ReflectorFx,
    referenceSymbol: referenceFiat(pair),
    from: args.from,
    to: args.to,
  };
}
