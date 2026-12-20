import type { RatesReference } from '@fair-fx/api-schema';
import { ReferenceSource, type Fiat } from '@fair-fx/core';
import type { LatestReferenceRow } from '@fair-fx/db/reads';
import { wholeUnits } from '../run/index.ts';

/**
 * The Reflector fiat price of `fiat` a run stored, as the API writes it. `null` when the run stored no
 * read of it, or a read that gave no price.
 */
export function ratesReference(reference: LatestReferenceRow | null, fiat: Fiat): RatesReference | null {
  if (reference === null || reference.price === null || reference.decimals === null || reference.oracle_time === null) {
    return null;
  }

  return {
    source: ReferenceSource.ReflectorFx,
    symbol: fiat,
    rate: wholeUnits(reference.price, reference.decimals),
    oracle_time: reference.oracle_time.toISOString(),
  };
}
