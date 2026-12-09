import type { GuardOutcome, SwapReceipt } from '@fair-fx/core';
import { Expect, Verdict, type Expectation } from './matrix.types.ts';

/**
 * Whether `outcome` meets `expected`. A case whose floor moved between the read and the swap is
 * inconclusive whatever happened, since its amounts no longer sit on the boundary it tests.
 */
export function caseVerdict(expected: Expectation, outcome: GuardOutcome<SwapReceipt>, floorMoved: boolean): Verdict {
  if (floorMoved) {
    return Verdict.Inconclusive;
  }

  const met = expected.kind === Expect.Accept ? 'value' in outcome : 'refusal' in outcome && outcome.refusal === expected.refusal;

  return met ? Verdict.Pass : Verdict.Fail;
}
