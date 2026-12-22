import type { ClosedHours, ClosedHoursKind, WeeklyWindow } from '@fair-fx/core';

/** What a limit says, in the units a person reads. The form, the contract and the words all meet here. */
export interface LimitTerms {
  /** How far below the FX rate a swap may go, in basis points. */
  readonly limitBps: number;
  /** The most one swap may pay, in whole units of what is paid. `0` pauses the direction. */
  readonly most: string;
  /** How old the FX rate may be, in seconds. */
  readonly ageSeconds: number;
  readonly closedHours: ClosedHours;
  /** The contracts of the venues the guard may call. */
  readonly venues: readonly string[];
}

/** The form as it was typed, right or wrong. */
export interface LimitForm {
  /** In percent. */
  readonly limit: string;
  readonly most: string;
  readonly minutes: string;
  readonly closed: ClosedHoursKind;
  /** The limit of the closed hours in percent, for the choice that has one. */
  readonly closedLimit: string;
  /** The closed hours. The form does not change them: a limit set elsewhere may have its own. */
  readonly window: WeeklyWindow;
  readonly soroswap: boolean;
  /** Contracts that were allowed elsewhere. The form has no switch for them, and keeps them. */
  readonly otherVenues: readonly string[];
}

/** The parts of the form that can be wrong, in the order they stand in. */
export enum LimitField {
  Limit = 'limit',
  Most = 'most',
  Minutes = 'minutes',
  ClosedLimit = 'closed_limit',
  Venues = 'venues',
}
