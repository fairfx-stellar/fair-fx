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

/** `write` judged by what the network did with it and the policy read back after it, `observed`. */
export function policyCaseResult(write: PolicyCase, observed: PolicyExpectation, transaction: string): CaseResult {
  const { expected } = write;
  const asExpected = observed.write === expected.write && observed.readBack === expected.readBack;

  return {
    rules: write.rules.join(', '),
    name: write.name,
    expected: policyText(expected),
    observed: policyText(observed),
    verdict: asExpected ? Verdict.Pass : Verdict.Fail,
    transaction,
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
