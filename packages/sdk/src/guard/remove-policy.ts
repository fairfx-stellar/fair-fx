import { removeGuardPolicy, type Pair } from '@fair-fx/core';
import type { GuardRequest, GuardWritePorts, RemovePolicyReport } from './guard.types.ts';
import { resolveGuardRequest } from './resolve-guard-request.ts';

/**
 * Removes the owner's policy for the direction of `request`, through a transaction the owner signs. The guard
 * then refuses every swap that way, and the opposite direction keeps its own policy. Without a policy the guard
 * refuses (`NoPolicy`) before anything is signed. Throws a RequestError for a request that cannot be asked.
 */
export async function removePolicy(ports: GuardWritePorts, pairs: readonly Pair[], request: GuardRequest): Promise<RemovePolicyReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);

  return { ...subject, outcome: await removeGuardPolicy(ports.writer, key) };
}
