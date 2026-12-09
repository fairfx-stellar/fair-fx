import { errorMessageWithCause, type GuardOutcome, type SwapReceipt } from '@fair-fx/core';
import { caseVerdict } from './case-verdict.ts';
import { expectedText, observedText } from './case-text.ts';
import { Verdict, type CaseResult, type RuleCase } from './matrix.types.ts';

/** `ruleCase` judged by what the guard did, `outcome`, and whether the floor moved under it. */
export function caseResult(ruleCase: RuleCase, outcome: GuardOutcome<SwapReceipt>, floorMoved: boolean): CaseResult {
  return {
    rules: ruleCase.rules.join(', '),
    name: ruleCase.name,
    expected: expectedText(ruleCase.expected),
    observed: observedText(outcome),
    verdict: caseVerdict(ruleCase.expected, outcome, floorMoved),
    transaction: 'value' in outcome ? outcome.value.transaction.hash : outcome.sent?.hash,
  };
}

/** `ruleCase` stopped by `error` before the guard could be judged. */
export function errorCaseResult(ruleCase: RuleCase, error: unknown): CaseResult {
  return {
    rules: ruleCase.rules.join(', '),
    name: ruleCase.name,
    expected: expectedText(ruleCase.expected),
    observed: `error: ${errorMessageWithCause(error)}`,
    verdict: Verdict.Error,
    transaction: undefined,
  };
}
