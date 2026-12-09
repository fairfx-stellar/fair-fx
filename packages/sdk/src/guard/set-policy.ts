import { writeGuardPolicy, type GuardPolicy, type Pair } from '@fair-fx/core';
import { requestMaxAmount, requestVenues, requestWholeNumber } from '../request/index.ts';
import { DEFAULT_MAX_ORACLE_AGE_SECONDS } from './guard.constants.ts';
import type { GuardWritePorts, SetPolicyReport, SetPolicyRequest } from './guard.types.ts';
import { defaultClosedHours } from './default-closed-hours.ts';
import { resolveGuardRequest } from './resolve-guard-request.ts';

/**
 * Sets the owner's policy for the direction of `request`, replacing any, through a transaction the
 * owner signs. The fiat and decimals of each token come from the pair as configured. A policy the
 * guard refuses (`InvalidPolicy`) is refused before anything is signed. Throws a RequestError for a
 * request that cannot be asked.
 */
export async function setPolicy(
  ports: GuardWritePorts,
  pairs: readonly Pair[],
  request: SetPolicyRequest,
): Promise<SetPolicyReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);
  const policy: GuardPolicy = {
    fiatIn: subject.input.fiat,
    fiatOut: subject.output.fiat,
    decimalsIn: subject.input.decimals,
    decimalsOut: subject.output.decimals,
    maxShortfallBps: requestWholeNumber(request.maxShortfallBps, 'max shortfall bps'),
    maxOracleAge: BigInt(requestWholeNumber(request.maxOracleAge ?? DEFAULT_MAX_ORACLE_AGE_SECONDS, 'max oracle age')),
    closedHours: request.closedHours ?? defaultClosedHours(),
    maxAmountIn: requestMaxAmount(request.maxAmount, subject.input),
    venues: requestVenues(request.venues ?? []),
  };

  return { ...subject, policy, outcome: await writeGuardPolicy(ports.writer, key, policy) };
}
