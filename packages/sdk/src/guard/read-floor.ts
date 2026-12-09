import { policyOutcome, readGuardFloor, type GuardKey, type GuardOutcome } from '@fair-fx/core';
import type { FloorReading, GuardPorts } from './guard.types.ts';

/**
 * The owner's policy, then the guard's floor of `amountIn` under it, or the refusal. A direction with
 * no policy is refused as the guard would refuse it, without asking for the floor. Other failures are
 * thrown.
 */
export async function readFloor(ports: GuardPorts, key: GuardKey, amountIn: bigint): Promise<GuardOutcome<FloorReading>> {
  const policy = await policyOutcome(ports.guard, key);
  if ('refusal' in policy) {
    return policy;
  }

  const floor = await readGuardFloor(ports.guard, key, amountIn);

  return 'refusal' in floor ? floor : { value: { evaluation: floor.value, policy: policy.value } };
}
