import type { SetPolicyReport } from '@fair-fx/sdk';
import { policySettingLines } from './policy-lines.ts';
import { subjectLine } from './subject-line.ts';

/** What `fairfx policy set` prints: the policy sent, then the transaction that set it, or why the guard refused it. */
export function policySetLines(report: SetPolicyReport): string[] {
  const { outcome } = report;
  const result =
    'refusal' in outcome
      ? `REFUSED: ${outcome.refusal}, nothing was signed or sent`
      : `SET in ledger ${outcome.value.ledger}, transaction ${outcome.value.hash}`;

  return [subjectLine(report), ...policySettingLines(report.policy, report.input), result];
}
