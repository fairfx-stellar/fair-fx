import type { WeeklyWindow } from '../market/index.ts';
import type { SentCall, SentTransaction } from '../transaction/index.ts';

/** Why `fx_guard` refused a call, named as in the contract's errors. */
export enum GuardRefusal {
  NoPolicy = 'NoPolicy',
  AmountOutOfRange = 'AmountOutOfRange',
  VenueNotAllowed = 'VenueNotAllowed',
  OracleMissing = 'OracleMissing',
  OracleStale = 'OracleStale',
  OracleInvalid = 'OracleInvalid',
  MarketClosed = 'MarketClosed',
  BelowFloor = 'BelowFloor',
  OverSpent = 'OverSpent',
  MathOverflow = 'MathOverflow',
  InvalidPolicy = 'InvalidPolicy',
  InvalidAsset = 'InvalidAsset',
}

/** How a policy treats the hours the FX market is closed. */
export enum ClosedHoursKind {
  /** No closed hours: the normal limit always applies. */
  None = 'none',
  /** Every call in the window is refused with `MarketClosed`. */
  Refuse = 'refuse',
  /** In the window, `maxShortfallBps` of the closed hours replaces the normal limit. */
  Limit = 'limit',
}

export type ClosedHours =
  | { readonly kind: ClosedHoursKind.None }
  | { readonly kind: ClosedHoursKind.Refuse; readonly window: WeeklyWindow }
  | { readonly kind: ClosedHoursKind.Limit; readonly window: WeeklyWindow; readonly maxShortfallBps: number };

/** An owner's policy for one direction, as `fx_guard` stores it. */
export interface GuardPolicy {
  /** The fiat each token is priced as, a symbol of the Reflector feed: `USD`, `EUR`. */
  readonly fiatIn: string;
  readonly fiatOut: string;
  readonly decimalsIn: number;
  readonly decimalsOut: number;
  readonly maxShortfallBps: number;
  /** Seconds. */
  readonly maxOracleAge: bigint;
  readonly closedHours: ClosedHours;
  /** In the smallest unit of the input token. 0 pauses the direction. */
  readonly maxAmountIn: bigint;
  /** Contract IDs of the venues `guarded_swap` may call. */
  readonly venues: readonly string[];
}

/** What `floor` and `check` return, amounts in the smallest unit of the output token. */
export interface GuardEvaluation {
  /** What the amount in is worth at the FX rate. */
  readonly refOut: bigint;
  /** The least output the policy accepts. */
  readonly floor: bigint;
  /** Unix seconds of the older of the two prices. */
  readonly oracleTime: bigint;
  readonly marketClosed: boolean;
}

/** What `guarded_swap` measured from balances, with the evaluation it checked them against. */
export interface SwapResult extends GuardEvaluation {
  /** How much of the input token left the user. */
  readonly spent: bigint;
  /** How much of the output token reached the user. */
  readonly received: bigint;
}

/** A swap the network applied through `guarded_swap`. */
export interface SwapReceipt {
  readonly result: SwapResult;
  readonly transaction: SentTransaction;
}

/**
 * One swap through `guarded_swap` under the policy of `key`: the user pays `amountIn` of `key.assetIn`
 * and receives `key.assetOut`. The routers pay out to the account that paid in, so the user is also the
 * recipient.
 */
export interface GuardSwap {
  readonly key: GuardKey;
  /** The account that signs and pays, as a StrKey (G...). */
  readonly user: string;
  readonly amountIn: bigint;
}

/** Whose policy, for which direction. Every address as a StrKey. */
export interface GuardKey {
  readonly owner: string;
  readonly assetIn: string;
  readonly assetOut: string;
}

/**
 * What a call returned, or why the guard refused it. A refusal carries `sent` when the network applied the
 * transaction and the guard made it fail there: the fee was paid and nothing else moved.
 */
export type GuardOutcome<T> =
  | { readonly value: T }
  | { readonly refusal: GuardRefusal; readonly sent?: SentTransaction | undefined };

/**
 * Read-only calls of one deployed `fx_guard`. Each resolves to the contract's value, unchecked, and rejects
 * with a GuardRefusalError when the guard refuses.
 */
export interface GuardContract {
  getPolicy(key: GuardKey): Promise<unknown>;
  floor(key: GuardKey, amountIn: bigint): Promise<unknown>;
  check(key: GuardKey, amountIn: bigint, amountOut: bigint): Promise<unknown>;
}

/** The calls of one deployed `fx_guard` that change it, each signed by the owner and sent. */
export interface GuardWriter {
  /** Sets the owner's policy for the direction of `key`, replacing any. Rejects with a GuardRefusalError when the guard refuses. */
  setPolicy(key: GuardKey, policy: GuardPolicy): Promise<SentTransaction>;
  /** Removes the owner's policy for the direction of `key`. Rejects with a GuardRefusalError, `NoPolicy` when there is none. */
  removePolicy(key: GuardKey): Promise<SentTransaction>;
}

/** `guarded_swap` of one deployed `fx_guard` over one venue, signed by the user and sent. */
export interface GuardSwapper {
  /**
   * Resolves to the applied transaction and the swap result, unchecked. Rejects with a GuardRefusalError
   * when the guard refuses, in simulation or in the applied transaction.
   */
  swap(swap: GuardSwap): Promise<SentCall>;
}
