import { errorCaseResult } from './case-result.ts';
import type { CasePorts, CaseResult, MatrixSubject, RuleCase } from './matrix.types.ts';
import { swapCase } from './swap-case.ts';

/**
 * Runs `cases` one after another, since the user is the source of every swap and each takes its next
 * sequence number. A case that fails for another reason than the guard is recorded as an error, and
 * the run goes on.
 */
export async function runMatrix(ports: CasePorts, subject: MatrixSubject, cases: readonly RuleCase[]): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const ruleCase of cases) {
    results.push(await swapCase(ports, subject, ruleCase).catch((error: unknown) => errorCaseResult(ruleCase, error)));
  }

  return results;
}
