import type { GuardPolicy } from '@fair-fx/core';
import { PolicyReadBack } from './matrix-case.types.ts';
import { samePolicy } from './same-policy.ts';

/** How `after`, read back after a write, compares with the policy in force `before` it and the one it `set`. */
export function policyReadBack(after: GuardPolicy | null, before: GuardPolicy, set: GuardPolicy): PolicyReadBack {
  if (samePolicy(after, set)) {
    return PolicyReadBack.AsSet;
  }

  return samePolicy(after, before) ? PolicyReadBack.Unchanged : PolicyReadBack.Neither;
}
