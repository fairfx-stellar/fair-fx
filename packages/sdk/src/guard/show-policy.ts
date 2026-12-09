import { readGuardPolicy, type Pair } from '@fair-fx/core';
import type { GuardPorts, GuardRequest, PolicyReport } from './guard.types.ts';
import { resolveGuardRequest } from './resolve-guard-request.ts';

/** The policy `request.owner` set for the direction. Throws a RequestError for a request that cannot be asked. Reads only. */
export async function showPolicy(ports: GuardPorts, pairs: readonly Pair[], request: GuardRequest): Promise<PolicyReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);

  return { ...subject, policy: await readGuardPolicy(ports.guard, key) };
}
