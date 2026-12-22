import { GuardMode, GuardRefusal } from '@fair-fx/core';
import { venueName } from '../display/index.ts';
import type { IconName } from '../view/icon.tsx';
import { EndKind, type SwapEnd, UnsignedCause } from './attempt.types.ts';
import { exact, money } from './figures.ts';
import type { SwapPlan } from './swap.types.ts';
import { wayOf } from './way.ts';

/** What a swap that did not go through says: its state, what became of the money, and why. */
export interface EndWords {
  readonly tone: 'bad' | 'quiet';
  readonly icon: IconName;
  readonly chip: string;
  readonly text: string;
}

const BY_LIMIT = 'Stopped by your limit';
const BY_GUARD = 'Stopped by the guard';

/** Why the guard refused, for all but the floor. */
const REFUSED: Record<Exclude<GuardRefusal, GuardRefusal.BelowFloor>, readonly [chip: string, why: string]> = {
  [GuardRefusal.NoPolicy]: [BY_GUARD, 'You have no limit for this swap any more, and the guard refuses every swap without one.'],
  [GuardRefusal.AmountOutOfRange]: [BY_LIMIT, 'It is more than your limit lets through in one swap.'],
  [GuardRefusal.VenueNotAllowed]: [BY_LIMIT, 'Your limit does not allow this venue.'],
  [GuardRefusal.OracleMissing]: [BY_GUARD, 'There was no FX rate to check it against.'],
  [GuardRefusal.OracleStale]: [BY_LIMIT, 'The FX rate got older than your limit allows, so it could not be checked.'],
  [GuardRefusal.OracleInvalid]: [BY_GUARD, 'The FX rate could not be used to check it.'],
  [GuardRefusal.MarketClosed]: [BY_LIMIT, 'The FX market closed, and your limit refuses swaps until it opens.'],
  [GuardRefusal.OverSpent]: [BY_GUARD, 'The venue tried to take more than you agreed to pay.'],
  [GuardRefusal.MathOverflow]: [BY_GUARD, 'The amount is too large for the guard to check.'],
  [GuardRefusal.InvalidPolicy]: [BY_GUARD, 'The guard cannot work with your limit. Set it again.'],
  [GuardRefusal.InvalidAsset]: [BY_GUARD, 'The guard cannot work with one of the two tokens.'],
};

/** The results of a payment the network applied and failed, as the XDR names them. */
const UNDONE: Readonly<Record<string, string>> = {
  pathPaymentStrictSendTooFewOffers: 'The order book had too few offers left.',
  pathPaymentStrictSendUnderfunded: 'Your account did not hold enough any more.',
  pathPaymentStrictSendSrcNoTrust: 'Your account does not hold the token it pays with.',
  pathPaymentStrictSendNoTrust: 'Your account cannot receive the token it would get.',
  pathPaymentStrictSendLineFull: 'Your account cannot hold that much of the token it would get.',
};

/** What stopped a swap at the floor, in the one or the other way. */
export function floorStopWords({ venue, floor, output }: SwapPlan, applied: boolean): string {
  const least = `your floor of ${money(floor)} ${output.code}`;
  if (!applied) {
    return `${venueName(venue)} came to pay less than ${least}, so you were not asked to sign.`;
  }

  return `${venueName(venue)} would have paid less than ${least}, so ${wayOf(venue) === GuardMode.A ? 'the guard' : 'the network'} undid the swap.`;
}

/** The ends that leave the money where it was. */
export type StoppedEnd = Exclude<SwapEnd, { kind: EndKind.Swapped | EndKind.Unsigned | EndKind.Unknown }>;

const NOT_STOPPED: readonly EndKind[] = [EndKind.Swapped, EndKind.Unsigned, EndKind.Unknown];

/** Whether `end` is one of a swap that is over and moved nothing. */
export function isStopped(end: SwapEnd): end is StoppedEnd {
  return !NOT_STOPPED.includes(end.kind);
}

/** The words for a swap that ended without swapping. What became of the money comes first. */
export function endWords(end: StoppedEnd, plan: SwapPlan): EndWords {
  const money = `Your ${exact(plan.amount)} ${plan.input.code} never left your wallet.`;
  const feeOnly = 'Only the network fee was paid.';
  switch (end.kind) {
    case EndKind.Refused: {
      const [chip, why] = end.refusal === GuardRefusal.BelowFloor ? [BY_LIMIT, floorStopWords(plan, end.hash !== null)] : REFUSED[end.refusal];

      return { tone: 'bad', icon: 'block', chip, text: end.hash === null ? `${money} ${why}` : `${money} ${why} ${feeOnly}` };
    }

    case EndKind.NoQuote:
      return { tone: 'quiet', icon: 'route', chip: 'No price', text: `${money} ${venueName(plan.venue)} had no price for this swap any more, so you were not asked to sign.` };
    case EndKind.NotSent:
      return { tone: 'quiet', icon: 'error', chip: 'Not sent', text: `${money} Something failed before the swap was sent, so nothing can come of it.` };
    case EndKind.NotTaken:
      return { tone: 'quiet', icon: 'schedule', chip: 'Not taken by the network', text: `${money} The swap was sent, and the network did not take it: it came too late, or the account lacks XLM for the fee. It cannot go through any more.` };
    case EndKind.Undone:
      return { tone: 'bad', icon: 'block', chip: 'Undone by the network', text: `${money} ${UNDONE[end.code ?? ''] ?? 'The swap failed when the ledger closed, and all of it was undone.'} ${feeOnly}` };
  }
}

/** The message when there was no signature. The swap is still there to look at. */
export function unsignedWords(cause: UnsignedCause, { walletName }: SwapPlan): string {
  switch (cause) {
    case UnsignedCause.TimedOut:
      return 'The time to sign ran out, so nothing was sent.';
    case UnsignedCause.FloorMoved:
      return 'The FX rate moved, and your floor with it. Nothing was sent. Check the new floor.';
    case UnsignedCause.WalletChanged:
      return `The account or the network changed in ${walletName}, so nothing was sent.`;
    case UnsignedCause.Canceled:
      return 'Canceled, so nothing was sent. A signature that still comes is not used.';
    case UnsignedCause.Refused:
      return 'You did not sign, so nothing was sent.';
  }
}

/** Who stopped it and how it names that, or what failed. */
export function stoppedFacts(end: StoppedEnd, { venue }: SwapPlan): readonly { readonly name: string; readonly value: string }[] {
  switch (end.kind) {
    case EndKind.Refused:
      return [{ name: 'Refused by', value: end.hash !== null && wayOf(venue) === GuardMode.B ? 'Stellar Testnet, under its minimum' : `fx_guard, ${end.refusal}` }];
    case EndKind.Undone:
      return [{ name: 'Undone by', value: end.code === null ? 'Stellar Testnet' : `Stellar Testnet, ${end.code}` }];
    case EndKind.NotSent:
      return [{ name: 'What failed', value: end.detail }];
    default:
      return [];
  }
}
