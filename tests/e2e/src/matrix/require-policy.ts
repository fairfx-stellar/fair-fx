import { readGuardPolicy, type GuardContract, type GuardKey, type GuardPolicy } from '@fair-fx/core';
import { RunError } from '../run/index.ts';

/** The policy of `key` in force on the guard. Throws a RunError when there is none. */
export async function requirePolicy(contract: GuardContract, key: GuardKey): Promise<GuardPolicy> {
  const policy = await readGuardPolicy(contract, key);
  if (policy === null) {
    throw new RunError('fx_guard has no policy for the case to change');
  }

  return policy;
}
