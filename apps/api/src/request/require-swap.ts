import { swapAssets, type Direction } from '@fair-fx/core';
import type { ApiPlan } from '../plan/index.ts';
import type { RequestedSwap } from './request.types.ts';
import { requirePair } from './require-pair.ts';

/** The swap of pair `pairId` in `direction`. Throws a RequestError for a pair the API does not serve. */
export function requireSwap(plan: ApiPlan, pairId: string, direction: Direction): RequestedSwap {
  const planned = requirePair(plan, pairId);

  return { planned, direction, assets: swapAssets(planned.pair, direction) };
}
