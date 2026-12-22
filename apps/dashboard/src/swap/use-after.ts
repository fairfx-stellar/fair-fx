import { readPolicy, readSwap } from './read-swap.ts';
import type { SwapPlan } from './swap.types.ts';
import { smallerThan, type Way, waysOf } from './ways.ts';
import type { Offer, Terms } from './swap.types.ts';
import { offersOf } from './offers.ts';
import { termsOf } from './terms.ts';
import { usePolled } from './use-polled.ts';

/** How things stand after a swap that did not go through. */
export interface After {
  /** The FX rate and the floor for the same amount now. */
  readonly terms: Terms;
  /** What the venue of the swap pays now. */
  readonly offer: Offer | null;
  readonly ways: readonly Way[];
}

/** Asks the venues for the amount of `plan` and for some smaller ones. A smaller one that fails is left out. */
export async function readAfter(plan: SwapPlan): Promise<After> {
  const read = (amount: string) => readSwap(plan.direction, amount, plan.account);
  const [{ policy }, same, ...smaller] = await Promise.all([
    readPolicy(plan.direction, plan.account),
    read(plan.amount),
    ...smallerThan(plan.amount).map((amount) => read(amount).catch(() => null)),
  ]);
  const terms = termsOf(same, policy);

  return { terms, offer: offersOf(same, terms, policy).find(({ venue }) => venue === plan.venue) ?? null, ways: waysOf(plan, [same, ...smaller], policy) };
}

/** Read once: what is offered as a way out is checked again before it can be signed. */
export function useAfter(id: string, plan: SwapPlan): After | null {
  return usePolled(id, () => readAfter(plan), null).value;
}
