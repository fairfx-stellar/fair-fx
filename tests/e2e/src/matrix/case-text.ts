import { formatDecimalAmount, type GuardOutcome, type SwapReceipt } from '@fair-fx/core';
import { TOKEN_DECIMALS } from '../run/index.ts';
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
