import type { ClosedHours, GuardPolicy, WeeklyWindow } from '@fair-fx/core';

/**
 * Where a case puts a closed window, from the second of the week the latest ledger closed at. Testnet's
 * clock cannot be set, so the window moves to the clock instead.
 */
export enum WindowPlacement {
  /** `start < end`, the ledger time inside. */
  Around = 'around the ledger time',
  /** `start > end`, the ledger time in the part from `start` to the end of the week. */
  WrapsAfterStart = 'wrapping the week, the ledger time after its start',
  /** `start > end`, the ledger time in the part from the start of the week to `end`. */
  WrapsBeforeEnd = 'wrapping the week, the ledger time before its end',
  /** `start > end`, the ledger time in the gap between `end` and `start`. */
  WrapsAround = 'wrapping the week around the ledger time',
}

/** How the policy is set before a swap case: as the run left it, removed, or with closed hours placed on the ledger's clock. */
export enum CasePolicyKind {
  Set = 'set',
  Removed = 'removed',
  ClosedHours = 'closed hours',
}

/** The owner sets closed hours in a window placed on the ledger's clock, before the swap. */
export interface ClosedHoursPolicy {
  readonly kind: CasePolicyKind.ClosedHours;
  readonly placement: WindowPlacement;
  /** The closed hours the owner sets in the placed window, from the policy in force. */
  closedHours(window: WeeklyWindow, current: GuardPolicy): ClosedHours;
}

export type CasePolicy = { readonly kind: CasePolicyKind.Set | CasePolicyKind.Removed } | ClosedHoursPolicy;

/** The limit the guard must price a closed-hours case with: whether the market counts as closed, and the limit then in force. */
export interface ExpectedLimit {
  readonly marketClosed: boolean;
  readonly maxShortfallBps: number;
}
