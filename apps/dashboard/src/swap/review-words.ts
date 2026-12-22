import { GuardMode } from '@fair-fx/core';
import { venueName } from '../display/index.ts';
import { exact, money } from './figures.ts';
import type { SwapPlan } from './swap.types.ts';
import { wayOf } from './way.ts';

/** What keeps the floor: the payment itself on SDEX, the guard contract on Soroswap. */
export function holdWords({ venue }: SwapPlan): string {
  return wayOf(venue) === GuardMode.B ? 'The payment carries your floor with it, so the network itself refuses less.' : 'The fx_guard contract makes the swap, and undoes it if it pays less.';
}

/** What happens under the floor. The guard works it out again, so there the figure may still move with the rate. */
export function underWords({ venue, floor, input, output }: SwapPlan): string {
  const least = `${money(floor)} ${output.code}`;

  return wayOf(venue) === GuardMode.B
    ? `If the ledger would pay under ${least}, nothing is swapped and your ${input.code} stays with you.`
    : `The guard works your floor out once more when the ledger closes, from the FX rate it has then. It is ${least} now. If the swap would pay less, nothing is swapped and your ${input.code} stays with you.`;
}

/** What the wallet is asked to sign, by the name it goes by there. */
export function signsWords({ venue }: SwapPlan): string {
  return wayOf(venue) === GuardMode.B ? 'Path payment, strict send' : 'Contract call, fx_guard';
}

/** What the wallet should show, to compare: exact, since the wallet does not round. */
export function walletFacts(plan: SwapPlan, fee: string | null) {
  const { venue, amount, input, output, floor } = plan;
  const last =
    wayOf(venue) === GuardMode.B
      ? { name: 'You receive at least', value: `${exact(floor)} ${output.code}`, strong: true }
      : { name: 'Contract', value: `fx_guard, for ${venueName(venue)}`, strong: true };

  return [
    { name: 'You send', value: `${exact(amount)} ${input.code}` },
    last,
    ...(fee === null ? [] : [{ name: 'Network fee at most', value: `${exact(fee)} XLM` }]),
    { name: 'Network', value: 'Stellar Testnet' },
  ];
}
