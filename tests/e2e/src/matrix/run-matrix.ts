import { errorCaseResult } from './case-result.ts';
import { caseRun } from './case-run.ts';
import type { MatrixCase } from './matrix-case.types.ts';
import type { CasePorts, CaseResult, MatrixSubject } from './matrix.types.ts';

/**
 * Runs `cases` one after another, in their order, since a case may change the policy the next one
 * runs under, and the user is the source of most transactions and each takes its next sequence number.
 * A case that fails for another reason than the guard is recorded as an error, and the run goes on.
 */
export async function runMatrix(ports: CasePorts, subject: MatrixSubject, cases: readonly MatrixCase[]): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const matrixCase of cases) {
    const result = caseRun(ports, subject, matrixCase);
    results.push(await result.catch((error: unknown) => errorCaseResult(matrixCase, error)));
  }

  return results;
}
