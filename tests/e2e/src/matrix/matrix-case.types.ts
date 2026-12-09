import type { GuardEvaluation, GuardPolicy, GuardRefusal, SentTransaction } from '@fair-fx/core';
import type { VenueAmounts } from '../venue/index.ts';
import type { CasePolicy } from './closed-hours.types.ts';
import type { OracleSetup } from './oracle-setup.types.ts';
import type { Expectation, MatrixSubject, PolicyWriter } from './matrix.types.ts';

export enum CaseKind {
  Swap = 'swap',
  PolicyWrite = 'policy write',
  PathPayment = 'path payment',
  Oracle = 'oracle',
}

/** Which direction a case swaps: the one the run's policy covers, or the opposite one, which has none. */
export enum CaseDirection {
  Policy = 'policy',
  Reverse = 'reverse',
}

/** Which venue a case calls: the one the policy lists, or one deployed from the same code that it does not. */
export enum CaseVenue {
  Listed = 'listed',
  Unlisted = 'unlisted',
}

/** Whom the venue pays: the user, who is the recipient, or a third account. */
export enum CasePayee {
  User = 'user',
  ThirdParty = 'third party',
}

/**
 * What the venue moves: set from the guard's evaluation of the amount in, read just before the swap,
 * or fixed, for a case the guard refuses before it prices anything.
 */
export type CaseAmounts =
  | { readonly fromEvaluation: (evaluation: GuardEvaluation, amountIn: bigint) => VenueAmounts }
  | { readonly fixed: VenueAmounts };

/** One swap through `guarded_swap` over a test venue, and what the rules it checks expect of it. */
export interface SwapCase {
  readonly kind: CaseKind.Swap;
  /** The IDs of the rules in the TDD's rule matrix this case checks: `R1`. */
  readonly rules: readonly string[];
  readonly name: string;
  readonly expected: Expectation;
  readonly policy: CasePolicy;
  readonly direction: CaseDirection;
  readonly venue: CaseVenue;
  readonly payee: CasePayee;
  readonly amountIn: bigint;
  readonly amounts: CaseAmounts;
}

/** What became of a policy write: the network applied it, failed it for authorization, or the guard refused it. */
export enum PolicyWrite {
  Applied = 'applied',
  AuthRejected = 'auth error',
  Refused = 'refused',
}

export type PolicyWriteOutcome =
  | { readonly kind: PolicyWrite.Applied | PolicyWrite.AuthRejected }
  | { readonly kind: PolicyWrite.Refused; readonly refusal: GuardRefusal };

/** The policy read back after a write, against the one in force before it and the one the write set. */
export enum PolicyReadBack {
  AsSet = 'policy read back as set',
  Unchanged = 'policy unchanged',
  Neither = 'policy read back as neither',
}

/** What a policy write case expects: what the network does with the write, and the policy read back after it. */
export interface PolicyExpectation {
  readonly write: PolicyWriteOutcome;
  readonly readBack: PolicyReadBack;
}

/** What became of a policy write, with the transaction the network applied, if it applied one. */
export interface SentPolicy {
  readonly write: PolicyWriteOutcome;
  readonly transaction: SentTransaction | undefined;
}

/** One `set_policy` call on the run's policy, and what the rules it checks expect of it. */
export interface PolicyCase {
  readonly kind: CaseKind.PolicyWrite;
  readonly rules: readonly string[];
  readonly name: string;
  readonly expected: PolicyExpectation;
  readonly writer: PolicyWriter;
  /** The policy the writer tries to set, from the one in force. */
  change(current: GuardPolicy, subject: MatrixSubject): GuardPolicy;
}

/**
 * What became of a Mode B swap: paid, refused by the guard's check before anything was sent, or failed by
 * the network at `destMin`, which the SDK reports as `BelowFloor` with the transaction. In the last the
 * guard takes no part: the network enforces `destMin`.
 */
export enum PathPaymentResult {
  Paid = 'paid',
  CheckRefused = 'refused by the guard\'s check: BelowFloor, nothing sent',
  UnderDestMin = 'failed by the network at destMin (BelowFloor), fee paid, the guard took no part',
}

/**
 * One Mode B swap through the SDK's `floorSwap`, against the issuer's one SDEX offer. The offer pays, for
 * `amountIn`, the floor plus `quotedOffset` when SDEX is quoted, and the floor plus `movedOffset`, when
 * set, once the guard has checked that quote and before the payment is sent.
 */
export interface PathPaymentCase {
  readonly kind: CaseKind.PathPayment;
  readonly rules: readonly string[];
  readonly name: string;
  readonly expected: PathPaymentResult;
  readonly amountIn: bigint;
  readonly quotedOffset: bigint;
  readonly movedOffset: bigint | undefined;
}

/** The usual swap, through a copy of the guard bound to the run's oracle copy, after the case sets the oracle. */
export interface OracleCase extends Omit<SwapCase, 'kind'> {
  readonly kind: CaseKind.Oracle;
  readonly oracle: OracleSetup;
}

export type MatrixCase = SwapCase | PolicyCase | PathPaymentCase | OracleCase;
