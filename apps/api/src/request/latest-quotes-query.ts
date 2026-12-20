import { ReferenceSource } from '@fair-fx/core';
import type { LatestQuotesQuery } from '@fair-fx/db/reads';
import type { RequestedSwap } from './request.types.ts';

/** What to read of the latest run for `swap`: its quotes, with the Reflector fiat price they are compared with. */
export function latestQuotesQuery(swap: RequestedSwap): LatestQuotesQuery {
  return {
    pair: swap.planned.pair.id,
    direction: swap.direction,
    referenceSource: ReferenceSource.ReflectorFx,
    referenceSymbol: swap.planned.referenceFiat,
  };
}
