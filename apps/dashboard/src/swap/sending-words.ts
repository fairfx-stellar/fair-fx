import { GuardMode } from '@fair-fx/core';
import { AttemptPhase } from './attempt.types.ts';
import type { SwapPlan } from './swap.types.ts';
import { wayOf } from './way.ts';

/** What a signed swap waits for. */
export function waitWords(phase: AttemptPhase, unknown: boolean): { readonly title: string; readonly text: string } {
  if (unknown) {
    return { title: 'Testnet did not say what became of it', text: 'It may have gone through. Look before you swap again.' };
  }

  return phase === AttemptPhase.Asking
    ? { title: 'Asking Testnet what became of it', text: 'The answer got lost. Your swap is not sent a second time.' }
    : { title: 'Waiting for the ledger to close', text: 'Usually about 5 seconds' };
}

/** What becomes of the money in each case. */
export function afterWords({ venue, input }: SwapPlan, unknown: boolean): string {
  if (unknown) {
    return `Either all of it went through or nothing did. If your ${input.code} is still there after a minute, nothing was swapped.`;
  }

  return `Above your floor the swap goes through. Under it, ${wayOf(venue) === GuardMode.A ? 'the guard undoes it' : 'the network refuses it'} and your ${input.code} stays with you.`;
}
