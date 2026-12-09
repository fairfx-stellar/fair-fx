import type { GuardContract, GuardKey, GuardPolicy, GuardRefusal, GuardRefusalError, GuardSwapper, SentTransaction } from '@fair-fx/core';
import type { VenueCallOf } from '@fair-fx/core/stellar';
import type { SwapOutcome } from '@fair-fx/sdk';

/** How one case came out. */
export enum Verdict {
  /** The guard did what the case expects. */
  Pass = 'pass',
  /** The guard did something else. */
  Fail = 'fail',
  /** The floor changed between the read and the swap, so the case did not test its boundary. */
  Inconclusive = 'inconclusive',
  /** The run failed before the guard could be judged: network, friendbot, setup. */
  Error = 'error',
}

export enum Expect {
  Accept = 'accept',
  Refuse = 'refuse',
}

/** What a swap case expects of the guard: the swap goes through, or the guard refuses it for this reason. */
export type Expectation = { readonly kind: Expect.Accept } | { readonly kind: Expect.Refuse; readonly refusal: GuardRefusal };

/** Who signs a policy write: the owner of the policy, or another account that tries to change it. */
export enum PolicyWriter {
  Owner = 'owner',
  Other = 'other',
}

/** One case, run and judged. Amounts in the text are in whole tokens. */
export interface CaseResult {
  /** The rule IDs, joined: `R1, R19`. */
  readonly rules: string;
  readonly name: string;
  readonly expected: string;
  readonly observed: string;
  readonly verdict: Verdict;
  /** The hash of the transaction the network applied, when it applied one. */
  readonly transaction: string | undefined;
}

/** The guard the cases run against: its reads, a swapper over the venue call a case builds, and policy writes. */
export interface CasePorts {
  readonly guard: GuardContract;
  swapperFor(venueCall: VenueCallOf): GuardSwapper;
  /** Sets the policy of `key`, signed and sent by `writer`, the transaction's source. */
  setPolicy(writer: PolicyWriter, key: GuardKey, policy: GuardPolicy): Promise<SentTransaction>;
  /** Removes the policy of `key`, as its owner. */
  removePolicy(key: GuardKey): Promise<SentTransaction>;
  /** The transaction `error` reports when the network applied it and failed it for authorization, else `undefined`. */
  authRejection(error: unknown): Promise<SentTransaction | undefined>;
  /** `error` as the guard's refusal when the guard raised it, else `undefined`. */
  guardRefusal(error: unknown): GuardRefusalError | undefined;
  /** When the latest ledger closed, in Unix seconds: the clock the guard reads. */
  ledgerTime(): Promise<number>;
  /**
   * Has the issuer post, or move, its one SDEX offer so that `amountIn` of the input token buys exactly
   * `amountOut` of the output token, and resolves once SDEX quotes that.
   */
  placeOffer(amountIn: bigint, amountOut: bigint): Promise<void>;
  /** The SDK's Mode B swap of `amountIn` by the user, with `beforePay` run after the guard's check and before the payment. */
  floorSwap(amountIn: bigint, beforePay: () => Promise<void>): Promise<SwapOutcome>;
  /**
   * Sets the USD price of the policy's output fiat, at the oracle's decimals, on the oracle the guard
   * reads, as set for Unix second `timestamp`. Only a guard bound to the run's oracle copy has one.
   */
  setOraclePrice(price: bigint, timestamp: bigint): Promise<void>;
  /** When the ledger that applied transaction `hash` closed, in Unix seconds. */
  transactionTime(hash: string): Promise<number>;
}

/** Who swaps, under which policy, and the accounts and venues the cases pick from. Addresses as StrKeys. */
export interface MatrixSubject {
  readonly key: GuardKey;
  readonly user: string;
  readonly venueId: string;
  readonly unlistedVenueId: string;
  readonly thirdParty: string;
}

/** A swap case's choices made concrete for one run. */
export interface CaseSwap {
  readonly key: GuardKey;
  readonly venueId: string;
  readonly payTo: string;
}
