import { readGuardFloor, type GuardContract, type GuardEvaluation, type GuardKey } from '@fair-fx/core';
import { RunError } from '../run/index.ts';

/** The guard's evaluation of `amountIn` under the policy of `key`. Throws a RunError when the guard refuses to give one. */
export async function requireEvaluation(contract: GuardContract, key: GuardKey, amountIn: bigint): Promise<GuardEvaluation> {
  const outcome = await readGuardFloor(contract, key, amountIn);
  if ('refusal' in outcome) {
    throw new RunError(`fx_guard gave no floor for the case: ${outcome.refusal}`);
  }

  return outcome.value;
}
