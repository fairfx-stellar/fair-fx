import { readGuardFloor, type GuardContract, type GuardKey } from '@fair-fx/core';
import { RunError } from '../run/index.ts';

/** The floor of `amountIn` under the run's policy. Throws a RunError when the guard refuses to give one. */
export async function requireFloor(contract: GuardContract, key: GuardKey, amountIn: bigint): Promise<bigint> {
  const outcome = await readGuardFloor(contract, key, amountIn);
  if ('refusal' in outcome) {
    throw new RunError(`fx_guard gave no floor for the case: ${outcome.refusal}`);
  }

  return outcome.value.floor;
}
