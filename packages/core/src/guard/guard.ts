import { guardRefusalOf } from './guard-refusal.ts';
import { evaluationResponseSchema, policyResponseSchema } from './guard.schema.ts';
import {
  ClosedHoursKind,
  type GuardContract,
  type GuardEvaluation,
  type GuardKey,
  type GuardOutcome,
  type GuardPolicy,
} from './guard.types.ts';
import { parseGuardResponse } from './parse-guard-response.ts';

/** The owner's policy for the direction of `key`, or `null` when there is none. */
export async function readGuardPolicy(contract: GuardContract, key: GuardKey): Promise<GuardPolicy | null> {
  return parseGuardResponse(policyResponseSchema, await contract.getPolicy(key));
}

/** The floor of `amountIn` under the owner's policy, or the refusal. Other failures are thrown. */
export function readGuardFloor(
  contract: GuardContract,
  key: GuardKey,
  amountIn: bigint,
): Promise<GuardOutcome<GuardEvaluation>> {
  return evaluationOutcome(() => contract.floor(key, amountIn));
}

/** Whether the policy accepts `amountOut` for `amountIn`, with its evaluation, or the refusal. Other failures are thrown. */
export function readGuardCheck(
  contract: GuardContract,
  key: GuardKey,
  amountIn: bigint,
  amountOut: bigint,
): Promise<GuardOutcome<GuardEvaluation>> {
  return evaluationOutcome(() => contract.check(key, amountIn, amountOut));
}

/** The evaluation `call` resolves to, or the guard's refusal when it fails with one. */
export async function evaluationOutcome(call: () => Promise<unknown>): Promise<GuardOutcome<GuardEvaluation>> {
  let value: unknown;
  try {
    value = await call();
  } catch (error) {
    const refusal = guardRefusalOf(error);
    if (refusal === null) {
      throw error;
    }

    return { refusal };
  }

  return { value: parseGuardResponse(evaluationResponseSchema, value) };
}

/** The limit in force: the closed hours' own limit while the market is closed, else the normal one. */
export function activeLimitBps(policy: GuardPolicy, marketClosed: boolean): number {
  const { closedHours } = policy;

  return marketClosed && closedHours.kind === ClosedHoursKind.Limit ? closedHours.maxShortfallBps : policy.maxShortfallBps;
}
