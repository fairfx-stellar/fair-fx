import type { GuardRefusal, GuardSwapper, SentTransaction, VenueId } from '@fair-fx/core';
import type { GuardAmountRequest, GuardFloor, GuardPorts, GuardSubject } from '../guard/index.ts';

/** What `guardedSwap` needs: the guard, to read the policy, and `guarded_swap` over a venue, signed by the user. */
export interface SwapPorts extends GuardPorts {
  /** `guarded_swap` over `venue`. Throws a RequestError for a venue it cannot swap through. */
  swapperFor(venue: VenueId): GuardSwapper;
}

/** A swap of `amount` by `user` through `venue`, under the owner's policy. */
export interface SwapRequest extends GuardAmountRequest {
  /** The account that signs, pays and receives, `G...`. */
  readonly user: string;
  readonly venue: VenueId;
}

/** A swap the network applied, amounts in whole units. */
export interface SwapDone {
  /** Of the input token, read from the user's balance. */
  readonly spent: string;
  /** Of the output token, read from the user's balance. */
  readonly received: string;
  /** The floor the guard held `received` to. */
  readonly floor: GuardFloor;
  /** How much less `received` is than the FX value of what was spent, in basis points of it. Positive means less. */
  readonly shortfallBps: bigint;
  readonly transaction: SentTransaction;
}

/**
 * The swap, or why the guard refused it. A refusal with `sent` was applied by the network and failed: the
 * fee was paid and nothing else moved. Without it, nothing was signed or sent.
 */
export type SwapOutcome =
  | { readonly swap: SwapDone }
  | { readonly refusal: GuardRefusal; readonly sent?: SentTransaction | undefined };

export interface SwapReport extends GuardSubject {
  readonly user: string;
  readonly venue: VenueId;
  /** In whole units of the input token. */
  readonly amountIn: string;
  readonly outcome: SwapOutcome;
}
