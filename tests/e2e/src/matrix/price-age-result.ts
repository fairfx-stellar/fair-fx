import { RUN_MAX_ORACLE_AGE_SECONDS } from '../run/index.ts';
import { Expect, Verdict, type CaseResult, type Expectation } from './matrix.types.ts';

/**
 * `result` with the age of the price, in seconds, in the ledger that applied the swap. A case that
 * `expected` the guard to accept fails when that price was older than the run policy's `max_oracle_age`:
 * the guard let a stale price through.
 */
export function priceAgeResult(result: CaseResult, expected: Expectation, ageSeconds: number): CaseResult {
  const staleAccept = expected.kind === Expect.Accept && ageSeconds > Number(RUN_MAX_ORACLE_AGE_SECONDS);

  return {
    ...result,
    observed: `${result.observed}, price ${ageSeconds} s old at the swap`,
    verdict: staleAccept ? Verdict.Fail : result.verdict,
  };
}
