import type { ApiPlan, PlannedPair } from '../plan/index.ts';
import { RequestError } from './request.error.ts';

/** The pair `pairId` as the API serves it. Throws a RequestError for a pair it does not serve. */
export function requirePair(plan: ApiPlan, pairId: string): PlannedPair {
  const planned = plan.pairs.find((candidate) => candidate.pair.id === pairId);
  if (planned === undefined) {
    const served = plan.pairs.map((candidate) => candidate.pair.id).join(', ');
    throw new RequestError(`pair: expected one of ${served}, got ${pairId}`);
  }

  return planned;
}
