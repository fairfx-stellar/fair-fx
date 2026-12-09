import type { GuardPolicy } from '@fair-fx/core';
import { policyToScVal } from '@fair-fx/core/stellar';

/** Whether `read`, a policy read back from the guard, is `policy`, compared as the guard stores it. */
export function samePolicy(read: GuardPolicy | null, policy: GuardPolicy): boolean {
  return read !== null && policyToScVal(read).toXDR('base64') === policyToScVal(policy).toXDR('base64');
}
