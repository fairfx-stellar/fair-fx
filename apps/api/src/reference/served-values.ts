import type { ApiPlan } from '../plan/index.ts';

/**
 * The values the running API takes for the parameters whose schema cannot list them, by parameter name:
 * they come from `plan`, and a request with another value is refused.
 */
export function servedValues(plan: ApiPlan): Readonly<Record<string, readonly string[]>> {
  return {
    pair: plan.pairs.map(({ pair }) => pair.id),
    amount: plan.ladder.map(String),
  };
}
