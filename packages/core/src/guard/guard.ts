import type { SentTransaction } from '../transaction/index.ts';
import { refusalOutcome } from './refusal-outcome.ts';
import { evaluationResponseSchema, policyResponseSchema, swapResultResponseSchema } from './guard.schema.ts';
import {
  ClosedHoursKind,
  GuardRefusal,
  type GuardContract,
  type GuardEvaluation,
  type GuardKey,
  type GuardOutcome,
  type GuardPolicy,
  type GuardSwap,
  type GuardSwapper,
  type GuardWriter,
  type SwapReceipt,
} from './guard.types.ts';
import { parseGuardResponse } from './parse-guard-response.ts';

/** The owner's policy for the direction of `key`, or `null` when there is none. */
export async function readGuardPolicy(contract: GuardContract, key: GuardKey): Promise<GuardPolicy | null> {
  return parseGuardResponse(policyResponseSchema, await contract.getPolicy(key));
}

/** The owner's policy for the direction of `key`, or the `NoPolicy` refusal the guard gives a direction without one. */
export async function policyOutcome(contract: GuardContract, key: GuardKey): Promise<GuardOutcome<GuardPolicy>> {
  const policy = await readGuardPolicy(contract, key);

  return policy === null ? { refusal: GuardRefusal.NoPolicy } : { value: policy };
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
  const outcome = await refusalOutcome(call);

  return 'refusal' in outcome ? outcome : { value: parseGuardResponse(evaluationResponseSchema, outcome.value) };
}

/** Sets the owner's policy for the direction of `key`, or the refusal, `InvalidPolicy` for values the guard does not accept. Other failures are thrown. */
export function writeGuardPolicy(
  writer: GuardWriter,
  key: GuardKey,
  policy: GuardPolicy,
): Promise<GuardOutcome<SentTransaction>> {
  return refusalOutcome(() => writer.setPolicy(key, policy));
}

/** Removes the owner's policy for the direction of `key`, or the refusal, `NoPolicy` when there is none. Other failures are thrown. */
export function removeGuardPolicy(writer: GuardWriter, key: GuardKey): Promise<GuardOutcome<SentTransaction>> {
  return refusalOutcome(() => writer.removePolicy(key));
}

/** Swaps through `guarded_swap` and gives what it measured, or the guard's refusal. Other failures are thrown. */
export async function swapThroughGuard(swapper: GuardSwapper, swap: GuardSwap): Promise<GuardOutcome<SwapReceipt>> {
  const outcome = await refusalOutcome(() => swapper.swap(swap));
  if ('refusal' in outcome) {
    return outcome;
  }

  const { transaction, returned } = outcome.value;

  return { value: { result: parseGuardResponse(swapResultResponseSchema, returned), transaction } };
}

/** The limit in force: the closed hours' own limit while the market is closed, else the normal one. */
export function activeLimitBps(policy: GuardPolicy, marketClosed: boolean): number {
  const { closedHours } = policy;

  return marketClosed && closedHours.kind === ClosedHoursKind.Limit ? closedHours.maxShortfallBps : policy.maxShortfallBps;
}
