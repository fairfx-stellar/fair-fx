import { CasePolicyKind, type CasePolicy, type ExpectedLimit } from './closed-hours.types.ts';
import type { CasePorts, MatrixSubject } from './matrix.types.ts';
import { setClosedHours } from './set-closed-hours.ts';

/**
 * Sets the policy a swap case runs under: leaves it, has the owner remove it, or set closed hours. Returns
 * the limit the guard must then price with, when the case checks it.
 */
export async function preparePolicy(ports: CasePorts, subject: MatrixSubject, policy: CasePolicy): Promise<ExpectedLimit | undefined> {
  switch (policy.kind) {
    case CasePolicyKind.Set:
      return undefined;
    case CasePolicyKind.Removed:
      await ports.removePolicy(subject.key);

      return undefined;
    case CasePolicyKind.ClosedHours:
      return setClosedHours(ports, subject, policy);
  }
}
