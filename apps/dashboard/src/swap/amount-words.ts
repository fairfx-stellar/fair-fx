import { formatDecimalAmount } from '@fair-fx/core';
import { heldOf } from '../chain/index.ts';
import { unitsOf } from './amount.ts';
import { money } from './figures.ts';
import { type Situation, Stage, type Terms } from './swap.types.ts';

/** What stands under the amount to pay: the balance, or why it is not enough or not shown. Short: a phone has little room beside the turn button. */
export function balanceWords(stage: Stage, { tokens: { input }, holdings, amount, failed }: Situation): string {
  if (stage === Stage.NoWallet) {
    return 'Connect a wallet first';
  }

  if (stage === Stage.WrongNetwork) {
    return 'Not on Testnet';
  }

  if (holdings === null) {
    return failed ? 'Balance not read' : 'Reading your balance';
  }

  const held = heldOf(holdings, input);
  if (held === null) {
    return `You have no ${input.code}`;
  }

  if (stage === Stage.OverBalance && amount !== null) {
    return `${money(formatDecimalAmount(amount - unitsOf(held, input.decimals), input.decimals))} too much`;
  }

  return `Balance ${money(held)}`;
}

/** What stands under the amount to get: what it is held to, or why it cannot be held. */
export function floorWords(stage: Stage, { tokens: { output }, amount, policy, reading, failed }: Situation, terms: Terms | null): string {
  if (stage === Stage.NoLimit || (policy === null && amount !== null)) {
    return 'The guard refuses swaps until you set a limit';
  }

  if (amount === null) {
    return 'Enter what you pay to see it';
  }

  if (reading === null || terms === null) {
    return failed ? 'The venues did not answer. Asking again.' : 'Asking the venues';
  }

  if (stage === Stage.MarketClosed) {
    return 'Refused until the FX market opens';
  }

  if (terms.floor === null) {
    return 'Cannot be checked without a recent FX rate';
  }

  return `At least ${money(terms.floor)} ${output.code}, or the swap is undone`;
}
