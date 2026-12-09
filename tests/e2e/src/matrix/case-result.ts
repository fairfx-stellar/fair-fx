import { errorMessageWithCause, type GuardOutcome, type SwapReceipt } from '@fair-fx/core';
import { caseVerdict } from './case-verdict.ts';
import { caseExpectedText, expectedText, observedText, policyText } from './case-text.ts';
import type { MatrixCase, PolicyCase, PolicyExpectation, SwapCase } from './matrix-case.types.ts';
import { Verdict, type CaseResult } from './matrix.types.ts';

/** `swap` judged by what the guard did, `outcome`, and whether the floor moved under it. */
export function caseResult(swap: SwapCase, outcome: GuardOutcome<SwapReceipt>, floorMoved: boolean): CaseResult {
  return {
    rules: swap.rules.join(', '),
    name: swap.name,
    expected: expectedText(swap.expected),
    observed: observedText(outcome),
    verdict: caseVerdict(swap.expected, outcome, floorMoved),
    transaction: 'value' in outcome ? outcome.value.transaction.hash : outcome.sent?.hash,
  };
}

/**
 * `write` judged by what became of it and the policy read back after it, `observed`. The two match when
 * their text does, which names the outcome, the guard's refusal if any, and the read back.
 */
export function policyCaseResult(write: PolicyCase, observed: PolicyExpectation, transaction: string | undefined): CaseResult {
  const expected = policyText(write.expected);
  const actual = policyText(observed);

  return {
    rules: write.rules.join(', '),
    name: write.name,
    expected,
    observed: actual,
    verdict: actual === expected ? Verdict.Pass : Verdict.Fail,
    transaction,
  };
}

/** `swap` failed before it swapped, since the guard priced it with another limit than the case set, `mispriced`. */
export function mispricedCaseResult(swap: SwapCase, mispriced: string): CaseResult {
  return {
    rules: swap.rules.join(', '),
    name: swap.name,
    expected: expectedText(swap.expected),
    observed: mispriced,
    verdict: Verdict.Fail,
    transaction: undefined,
  };
}

/** `matrixCase` stopped by `error` before the guard could be judged. */
export function errorCaseResult(matrixCase: MatrixCase, error: unknown): CaseResult {
  return {
    rules: matrixCase.rules.join(', '),
    name: matrixCase.name,
    expected: caseExpectedText(matrixCase),
    observed: `error: ${errorMessageWithCause(error)}`,
    verdict: Verdict.Error,
    transaction: undefined,
  };
}
