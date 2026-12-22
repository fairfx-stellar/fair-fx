import { formatDecimalAmount } from '@fair-fx/core';
import { heldOf, shortId } from '../chain/index.ts';
import { percentOf, venueName } from '../display/index.ts';
import { exact, money } from './figures.ts';
import { closedUntil } from './market-words.ts';
import { type Situation, Stage, type Terms } from './swap.types.ts';

/** What the main button says: the way on, or why there is none. */
export function buttonWords(stage: Stage, { tokens: { input, output }, holdings, policy, pick }: Situation): string {
  switch (stage) {
    case Stage.NoWallet:
      return 'Connect wallet';
    case Stage.WrongNetwork:
      return 'Waiting for Testnet';
    case Stage.NoAccount:
      return 'Your account is not on Testnet yet';
    case Stage.NoPaidToken:
      return `Your wallet has no ${input.code}`;
    case Stage.NoGotToken:
      return `Add ${output.code} to your wallet first`;
    case Stage.NoFee:
      return 'No XLM for the network fee';
    case Stage.NoLimit:
      return 'Set a limit';
    case Stage.LimitBroken:
      return 'Set your limit again';
    case Stage.Paused:
      return 'Your limit is paused';
    case Stage.NoAmount:
      return 'Enter an amount';
    case Stage.OverBalance:
      return `Pay ${money((holdings && heldOf(holdings, input)) ?? '0')} ${input.code} or less`;
    case Stage.OverMost:
      return `Your limit is ${exact(formatDecimalAmount(policy?.maxAmountIn ?? 0n, input.decimals))} ${input.code} a swap`;
    case Stage.TooSmall:
      return 'Enter a larger amount';
    case Stage.MarketClosed:
      return `Closed until ${closedUntil(policy).replace(' at ', ', ')}`;
    case Stage.NoRate:
      return 'Waiting for a new rate';
    case Stage.NoAnswer:
      return 'Testnet does not answer';
    case Stage.NoVenue:
      return 'No venue can make this swap';
    case Stage.UnderFloor:
      return `${venueName(pick?.venue ?? '')} pays under your floor`;
    case Stage.Reading:
      return 'Asking the venues';
    case Stage.Ready:
      return 'Review swap';
  }
}

/** The line over the picture. */
export function pictureWords(stage: Stage, { tokens: { output }, amount, reading, failed }: Situation, terms: Terms | null): string {
  if (amount === null) {
    return 'Enter an amount to see it against the FX rate.';
  }

  if (reading === null || terms === null) {
    return failed ? 'The venues did not answer. Asking again.' : 'Asking the venues';
  }

  if (terms.fair === null) {
    return 'Not judged, there is no recent FX rate';
  }

  if (terms.floor === null) {
    return `At the FX rate it is worth ${money(terms.fair)} ${output.code}.`;
  }

  if (stage === Stage.MarketClosed) {
    return `Your floor would be ${money(terms.floor)} ${output.code}. Nothing is swapped until the FX market opens.`;
  }

  return `Above your floor of ${money(terms.floor)} ${output.code} the swap goes through. Under it, it is undone.`;
}

/** The limit in one line, and what it lets through under it. */
export function limitWords(stage: Stage, { tokens: { input }, policy }: Situation, limitBps: number): { readonly title: string; readonly text: string } {
  if (stage === Stage.NoWallet) {
    return { title: `Shown with a limit of ${percentOf(limitBps)}`, text: 'Connect a wallet to use your own' };
  }

  if (policy === undefined) {
    return { title: 'Your limit', text: 'Reading it from the guard' };
  }

  if (policy === null) {
    return { title: 'You have no limit yet', text: 'The guard refuses every swap without one' };
  }

  const title = `Your limit is ${percentOf(limitBps)} below the FX rate`;

  return policy.maxAmountIn === 0n
    ? { title, text: 'Paused, nothing may be swapped' }
    : { title, text: `${exact(formatDecimalAmount(policy.maxAmountIn, input.decimals))} ${input.code} at most in one swap` };
}

/** The issuer of a token, short, since Testnet has many of the same name. */
export function issuerWords(code: string, issuer: string): string {
  return `${code} issued by ${shortId(issuer)}`;
}
