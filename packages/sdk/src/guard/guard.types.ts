import type {
  Direction,
  GuardContract,
  GuardEvaluation,
  GuardKey,
  GuardPolicy,
  GuardRefusal,
  Pair,
  PinnedAsset,
} from '@fair-fx/core';

/** What the guard commands read: one deployed `fx_guard`. */
export interface GuardPorts {
  readonly guard: GuardContract;
}

/** Whose policy, for which direction of which pair. */
export interface GuardRequest {
  /** The account that set the policy, `G...`. */
  readonly owner: string;
  /** `BASE/QUOTE` as in `pairs.json`, for example `USDC/EURC`. */
  readonly pair: string;
  readonly direction: Direction;
}

/** A swap of `amount` under the owner's policy. */
export interface GuardAmountRequest extends GuardRequest {
  /** In whole units of the input token, as a decimal string: `"100"`, `"2.5"`. */
  readonly amount: string;
}

/** A swap of `amount` that would pay `amountOut`, under the owner's policy. */
export interface GuardCheckRequest extends GuardAmountRequest {
  /** In whole units of the output token, as a decimal string. */
  readonly amountOut: string;
}

/** The pair, the direction and the tokens a guard request resolved to. */
export interface GuardSubject {
  readonly pair: Pair;
  readonly direction: Direction;
  readonly owner: string;
  readonly input: PinnedAsset;
  readonly output: PinnedAsset;
}

/** A request resolved against the configured pairs, ready to ask the guard. */
export interface ResolvedGuardRequest {
  readonly subject: GuardSubject;
  readonly key: GuardKey;
}

/** The owner's policy for the direction, `null` when there is none. */
export interface PolicyReport extends GuardSubject {
  readonly policy: GuardPolicy | null;
}

/** The guard's evaluation of an amount, and the policy it was made under. */
export interface FloorReading {
  readonly evaluation: GuardEvaluation;
  readonly policy: GuardPolicy;
}

/** What the guard computed for an amount, amounts in whole units of the output token. */
export interface GuardFloor {
  /** What the amount in is worth at the FX rate. */
  readonly refOut: string;
  /** The least output the policy accepts. */
  readonly floor: string;
  /** The limit in force: the closed hours' own limit while the market is closed. */
  readonly limitBps: number;
  /** Unix seconds of the older of the two prices the guard read. */
  readonly oracleTime: number;
  readonly marketClosed: boolean;
}

/** The floor for an amount, or why the guard refused to give one. */
export type FloorOutcome = { readonly floor: GuardFloor } | { readonly refusal: GuardRefusal };

export interface FloorReport extends GuardSubject {
  /** In whole units of the input token. */
  readonly amountIn: string;
  readonly outcome: FloorOutcome;
}

export interface CheckReport extends GuardSubject {
  /** In whole units of the input token. */
  readonly amountIn: string;
  /** In whole units of the output token. */
  readonly amountOut: string;
  /** Why the guard refuses `amountOut`, `null` when it accepts it. */
  readonly refusal: GuardRefusal | null;
  /** The floor for `amountIn`, read beside the check. `null` when the guard gave none. */
  readonly floor: GuardFloor | null;
  /**
   * How much less `amountOut` is than the FX value of `amountIn`, in basis points of it, rounded up
   * as the guard rounds. Positive means less. `null` when the guard gave no floor.
   */
  readonly shortfallBps: bigint | null;
}
