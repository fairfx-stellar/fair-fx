import type { E2eRun } from '../run/index.ts';
import { errorCaseResult } from './case-result.ts';
import type { CaseResult, RuleCase } from './matrix.types.ts';
import { swapCase } from './swap-case.ts';

/**
 * Runs `cases` one after another, since the user is the source of every swap and each takes its next
 * sequence number. A case that fails for another reason than the guard is recorded as an error, and
 * the run goes on.
 */
export async function runMatrix(run: E2eRun, cases: readonly RuleCase[]): Promise<CaseResult[]> {
  const results: CaseResult[] = [];
  for (const ruleCase of cases) {
    results.push(await swapCase(run, ruleCase).catch((error: unknown) => errorCaseResult(ruleCase, error)));
  }

  return results;
}
