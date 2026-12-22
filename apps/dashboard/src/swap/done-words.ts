import { shortfallWords } from '../display/index.ts';
import type { SwappedEnd } from './attempt.types.ts';
import { difference, exact, money } from './figures.ts';
import { unitsOf } from './amount.ts';
import type { SwapPlan } from './swap.types.ts';

/** What a swap that went through brought, against the FX rate. */
export function doneWords({ received, fair }: SwappedEnd, { amount, input, output }: SwapPlan): string {
  const paid = `${exact(amount)} ${input.code}`;
  if (received === null) {
    return `Your ${paid} was swapped. How much ${output.code} came back could not be read. Your wallet shows it.`;
  }

  const { by, less } = difference(received, fair);
  const same = unitsOf(received, output.decimals) === unitsOf(fair, output.decimals);

  return `reached your wallet for ${paid}. That is ${same ? shortfallWords(0) : `${money(by)} ${output.code} ${less ? 'less' : 'more'} than the FX rate`}.`;
}

/** What happened between the quote and the ledger. */
export function movedWords({ received }: SwappedEnd, { pays, output }: SwapPlan): string {
  if (received === null) {
    return 'What was quoted, since the paid amount could not be read.';
  }

  const { by, less } = difference(received, pays);

  return unitsOf(received, output.decimals) === unitsOf(pays, output.decimals)
    ? 'It paid what was quoted, to the last digit.'
    : `Between the quote and the ledger it moved ${money(by)} ${output.code} ${less ? 'against you' : 'your way'}.`;
}
