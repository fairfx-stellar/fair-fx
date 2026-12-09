import { formatDecimalAmount, type GuardOutcome, type SwapReceipt } from '@fair-fx/core';
import type { SwapOutcome } from '@fair-fx/sdk';
import { TOKEN_DECIMALS } from '../run/index.ts';
import { CaseKind, PathPaymentResult, PolicyWrite, type MatrixCase, type PolicyExpectation } from './matrix-case.types.ts';
import { pathPaymentResultOf } from './path-payment-result-of.ts';
import { Expect, type Expectation } from './matrix.types.ts';

/** `expected` as the table shows it. */
export function expectedText(expected: Expectation): string {
  return expected.kind === Expect.Accept ? 'accepted' : `refused: ${expected.refusal}`;
}

/** `outcome` as the table shows it: what arrived, or the refusal and whether anything was sent. */
export function observedText(outcome: GuardOutcome<SwapReceipt>): string {
  if ('value' in outcome) {
    const { received, floor } = outcome.value.result;

    return `accepted: received ${formatDecimalAmount(received, TOKEN_DECIMALS)}, floor ${formatDecimalAmount(floor, TOKEN_DECIMALS)}`;
  }

  return outcome.sent === undefined
    ? `refused: ${outcome.refusal}, in simulation, nothing sent`
    : `refused: ${outcome.refusal}, by the network, fee paid`;
}

/** How the guard priced a swap, as the table shows it. */
export function pricingText(marketClosed: boolean, floor: bigint): string {
  return `${marketClosed ? 'market closed' : 'market open'}, floor ${formatDecimalAmount(floor, TOKEN_DECIMALS)}`;
}

/** What a policy write did, or is expected to do, as the table shows it. */
export function policyText(policy: PolicyExpectation): string {
  const { write } = policy;
  const writeText = write.kind === PolicyWrite.Refused ? `${write.kind}: ${write.refusal}` : write.kind;

  return `${writeText}, ${policy.readBack}`;
}

/** What became of a Mode B swap, as the table shows it: what arrived and the floor, or why it did not go through. */
export function pathPaymentText(outcome: SwapOutcome): string {
  if ('swap' in outcome) {
    const { received, floor } = outcome.swap;

    return `${PathPaymentResult.Paid}: received ${received}, floor ${floor.floor}`;
  }

  const sent = outcome.sent === undefined ? 'nothing sent' : 'fee paid';

  return pathPaymentResultOf(outcome) ?? `refused: ${outcome.refusal}, ${sent}`;
}

/** What `matrixCase` expects, as the table shows it. */
export function caseExpectedText(matrixCase: MatrixCase): string {
  switch (matrixCase.kind) {
    case CaseKind.Swap:
    case CaseKind.Oracle:
      return expectedText(matrixCase.expected);
    case CaseKind.PolicyWrite:
      return policyText(matrixCase.expected);
    case CaseKind.PathPayment:
      return matrixCase.expected;
  }
}
