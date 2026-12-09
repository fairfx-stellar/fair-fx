import type { PathAsset, PinnedAsset } from '../asset/index.ts';
import type { SentTransaction } from '../transaction/index.ts';

/**
 * A `path_payment_strict_send` from `user` to `user`: all of `sendAmount` is paid, and the network fails
 * the payment unless it delivers at least `destMin`. Amounts are in the smallest unit of each asset.
 */
export interface PathPayment {
  /** The account that signs, pays and receives, `G...`. */
  readonly user: string;
  readonly send: PinnedAsset;
  readonly sendAmount: bigint;
  readonly receive: PinnedAsset;
  readonly destMin: bigint;
  /** The assets between `send` and `receive`, empty for a direct trade. */
  readonly path: readonly PathAsset[];
}

/** A path payment the network applied, and what it delivered, in the smallest unit of the asset received. */
export interface PaidPath {
  readonly transaction: SentTransaction;
  readonly received: bigint;
}

/** Sends path payments the user signs. */
export interface PathPayer {
  /** Rejects with an UnderDestMinError when the network applied the payment and failed it at `destMin`. */
  pay(payment: PathPayment): Promise<PaidPath>;
}
