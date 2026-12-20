import type { PairsResponse } from '@fair-fx/api-schema';
import { Direction } from '@fair-fx/core';
import type { ApiPlan } from './plan.types.ts';

/** `plan` as `GET /v1/pairs` answers it. */
export function pairsResponse(plan: ApiPlan): PairsResponse {
  return {
    network: plan.network,
    ladder: plan.ladder.map(String),
    directions: Object.values(Direction),
    pairs: plan.pairs.map(({ pair }) => ({ pair: pair.id, base: pair.base, quote: pair.quote })),
  };
}
