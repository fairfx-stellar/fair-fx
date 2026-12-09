import type { GuardEvaluation, GuardPolicy, SentTransaction } from '@fair-fx/core';
import type { VenueAmounts } from '../venue/index.ts';
import type { Expectation, MatrixSubject, PolicyWriter } from './matrix.types.ts';

export enum CaseKind {
  Swap = 'swap',
  PolicyWrite = 'policy write',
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

/** Whether the run's policy is in force for the swap, or the owner removes it first. */
export enum CasePolicy {
  Set = 'set',
  Removed = 'removed',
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

/** What the network did with a policy write. */
export enum PolicyWrite {
  Applied = 'applied',
  AuthRejected = 'auth error',
}

/** The policy read back after a write, against the one in force before it and the one the write set. */
export enum PolicyReadBack {
  AsSet = 'policy read back as set',
  Unchanged = 'policy unchanged',
  Neither = 'policy read back as neither',
}

/** What a policy write case expects: what the network does with the write, and the policy read back after it. */
export interface PolicyExpectation {
  readonly write: PolicyWrite;
  readonly readBack: PolicyReadBack;
}

/** A policy write the network applied, or failed for authorization, with its transaction. */
export interface SentPolicy {
  readonly write: PolicyWrite;
  readonly transaction: SentTransaction;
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

export type MatrixCase = SwapCase | PolicyCase;
