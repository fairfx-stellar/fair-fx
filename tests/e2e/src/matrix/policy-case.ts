import { readGuardPolicy } from '@fair-fx/core';
import { RunError } from '../run/index.ts';
import { policyCaseResult } from './case-result.ts';
import type { PolicyCase } from './matrix-case.types.ts';
import type { CasePorts, CaseResult, MatrixSubject } from './matrix.types.ts';
import { policyReadBack } from './policy-read-back.ts';
import { requirePolicy } from './require-policy.ts';
import { samePolicy } from './same-policy.ts';
import { sendPolicy } from './send-policy.ts';

/**
 * Has the case's writer set the policy `write.change` makes of the one in force, then reads the policy
 * back and judges both.
 */
export async function policyCase(ports: CasePorts, subject: MatrixSubject, write: PolicyCase): Promise<CaseResult> {
  const before = await requirePolicy(ports.guard, subject.key);
  const set = write.change(before, subject);
  if (samePolicy(set, before)) {
    throw new RunError('the case sets the policy already in force, so its read back proves nothing');
  }

  const sent = await sendPolicy(ports, write.writer, subject.key, set);
  const after = await readGuardPolicy(ports.guard, subject.key);

  return policyCaseResult(write, { write: sent.write, readBack: policyReadBack(after, before, set) }, sent.transaction?.hash);
}
