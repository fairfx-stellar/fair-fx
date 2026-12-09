import type { GuardMode, GuardRefusal, GuardSwapper, PathPayer, SentTransaction, VenueAdapter, VenueId } from '@fair-fx/core';
import type { SdexRoute } from '@fair-fx/venues';
import type { GuardAmountRequest, GuardFloor, GuardPorts, GuardSubject } from '../guard/index.ts';

/**
 * What `swap` needs: the guard, to read the policy and the floor, then for Mode A `guarded_swap` over a
 * venue, and for Mode B SDEX quotes and path payments. The user signs either.
 */
export interface SwapPorts extends GuardPorts {
  /** `guarded_swap` over `venue`. Throws a RequestError for a venue it cannot swap through. */
  swapperFor(venue: VenueId): GuardSwapper;
  /** SDEX and the Classic AMM, quoted with the path a payment takes. */
  readonly pathQuoter: VenueAdapter<SdexRoute>;
  readonly pathPayer: PathPayer;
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
  /** The floor `received` was held to: by the guard in Mode A, by the network as `destMin` in Mode B. */
  readonly floor: GuardFloor;
  /** How much less `received` is than the FX value of what was spent, in basis points of it. Positive means less. */
  readonly shortfallBps: bigint;
  readonly transaction: SentTransaction;
}

/**
 * The swap, or why it was refused. A refusal with `sent` was applied by the network and failed: the fee was
 * paid and nothing else moved. In Mode A the guard failed it; in Mode B the network failed it at `destMin`,
 * the floor, which is `BelowFloor`. Without `sent`, nothing was signed or sent.
 */
export type SwapOutcome =
  | { readonly swap: SwapDone }
  | { readonly refusal: GuardRefusal; readonly sent?: SentTransaction | undefined };

export interface SwapReport extends GuardSubject {
  readonly user: string;
  readonly venue: VenueId;
  /** How the floor was enforced: A, by the guard around the swap; B, by the network as `destMin`. */
  readonly mode: GuardMode;
  /** In whole units of the input token. */
  readonly amountIn: string;
  readonly outcome: SwapOutcome;
}
