import type { GuardContract, GuardEvaluation, GuardKey, GuardRefusal, GuardSwapper } from '@fair-fx/core';
import type { VenueCallOf } from '@fair-fx/core/stellar';
import type { VenueAmounts } from '../venue/index.ts';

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

/** What a case expects of the guard: the swap goes through, or the guard refuses it for this reason. */
export type Expectation = { readonly kind: Expect.Accept } | { readonly kind: Expect.Refuse; readonly refusal: GuardRefusal };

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
export interface RuleCase {
  /** The IDs of the rules in the TDD's rule matrix this case checks: `R1`. */
  readonly rules: readonly string[];
  readonly name: string;
  readonly expected: Expectation;
  readonly direction: CaseDirection;
  readonly venue: CaseVenue;
  readonly payee: CasePayee;
  readonly amountIn: bigint;
  readonly amounts: CaseAmounts;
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

/** The guard the cases run against: its reads, and a swapper over the venue call a case builds. */
export interface CasePorts {
  readonly guard: GuardContract;
  swapperFor(venueCall: VenueCallOf): GuardSwapper;
}

/** Who swaps, under which policy, and the accounts and venues the cases pick from. Addresses as StrKeys. */
export interface MatrixSubject {
  readonly key: GuardKey;
  readonly user: string;
  readonly venueId: string;
  readonly unlistedVenueId: string;
  readonly thirdParty: string;
}

/** A case's choices made concrete for one run. */
export interface CaseSwap {
  readonly key: GuardKey;
  readonly venueId: string;
  readonly payTo: string;
}
