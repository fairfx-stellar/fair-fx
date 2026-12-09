import type { GuardContract, GuardKey, GuardRefusal, GuardSwapper } from '@fair-fx/core';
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

/** One case of a rule of the matrix, swapped through `guarded_swap` over the test venue. */
export interface RuleCase {
  /** The rule's ID in the TDD's rule matrix: `R1`. */
  readonly rule: string;
  readonly name: string;
  readonly expected: Expectation;
  readonly amountIn: bigint;
  /** What the venue moves, given the floor the guard gave for `amountIn` just before the swap. */
  venueAmounts(floor: bigint): VenueAmounts;
}

/** One case, run and judged. Amounts in the text are in whole tokens. */
export interface CaseResult {
  readonly rule: string;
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

/** Who swaps, under which policy, over which venue. Addresses as StrKeys. */
export interface MatrixSubject {
  readonly key: GuardKey;
  readonly user: string;
  readonly venueId: string;
}
