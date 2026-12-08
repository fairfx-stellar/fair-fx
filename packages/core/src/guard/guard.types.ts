import type { WeeklyWindow } from '../market/index.ts';
import type { SentTransaction } from '../transaction/index.ts';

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
}
