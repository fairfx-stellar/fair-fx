import { referenceFiat, type PairsConfig } from '@fair-fx/core';
import type { ApiPlan } from './plan.types.ts';

/**
 * What the API serves for `config`. Throws a ConfigError for a pair whose quotes have no one currency
 * to be compared in, so the server does not start on it.
 */
export function apiPlan(config: PairsConfig): ApiPlan {
  return {
    network: config.network,
    ladder: config.ladder,
    pairs: config.pairs.map((pair) => ({ pair, referenceFiat: referenceFiat(pair) })),
  };
}
