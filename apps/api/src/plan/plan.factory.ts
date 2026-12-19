import { buildPairsConfig } from '@fair-fx/core/testing';
import { apiPlan } from './api-plan.ts';
import type { ApiPlan } from './plan.types.ts';

/** USDC/EURC on mainnet with the ladder of 10 rungs, `overrides` on top. */
export function buildApiPlan(overrides: Partial<ApiPlan> = {}): ApiPlan {
  return { ...apiPlan(buildPairsConfig()), ...overrides };
}
