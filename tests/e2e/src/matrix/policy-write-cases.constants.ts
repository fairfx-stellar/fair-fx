import { GuardRefusal, SECONDS_PER_WEEK } from '@fair-fx/core';
import { withSameLimitIn } from './closed-hours-of.ts';
import { CaseKind, PolicyReadBack, PolicyWrite, type PolicyCase } from './matrix-case.types.ts';
import { TIGHTER_SHORTFALL_BPS } from './matrix.constants.ts';
import { PolicyWriter } from './matrix.types.ts';

/** A closed window the guard refuses to store, and what a write of it expects. */
const INVALID_WINDOW = {
  kind: CaseKind.PolicyWrite,
  rules: ['R18'],
  expected: { write: { kind: PolicyWrite.Refused, refusal: GuardRefusal.InvalidPolicy }, readBack: PolicyReadBack.Unchanged },
  writer: PolicyWriter.Owner,
} as const;

/**
 * The policy writes: who may change the policy (R14) and which closed windows the guard stores (R18). The
 * valid window keeps the normal limit, so it changes no swap that follows.
 */
export const POLICY_WRITE_CASES: readonly PolicyCase[] = [
  {
    ...INVALID_WINDOW,
    name: 'the owner sets a closed window with start equal to end',
    change: (current) => withSameLimitIn({ start: 3_600, end: 3_600 }, current),
  },
  {
    ...INVALID_WINDOW,
    name: 'the owner sets a closed window that starts at 604800',
    change: (current) => withSameLimitIn({ start: SECONDS_PER_WEEK, end: 3_600 }, current),
  },
  {
    ...INVALID_WINDOW,
    name: 'the owner sets a closed window that ends at 604800',
    change: (current) => withSameLimitIn({ start: 3_600, end: SECONDS_PER_WEEK }, current),
  },
  {
    kind: CaseKind.PolicyWrite,
    rules: ['R18'],
    name: 'the owner sets a closed window from 0 to 604799',
    expected: { write: { kind: PolicyWrite.Applied }, readBack: PolicyReadBack.AsSet },
    writer: PolicyWriter.Owner,
    change: (current) => withSameLimitIn({ start: 0, end: SECONDS_PER_WEEK - 1 }, current),
  },
  {
    kind: CaseKind.PolicyWrite,
    rules: ['R14'],
    name: 'another account lists the unlisted venue in the user\'s policy',
    expected: { write: { kind: PolicyWrite.AuthRejected }, readBack: PolicyReadBack.Unchanged },
    writer: PolicyWriter.Other,
    change: (current, subject) => ({ ...current, venues: [...current.venues, subject.unlistedVenueId] }),
  },
  {
    kind: CaseKind.PolicyWrite,
    rules: ['R14'],
    name: 'the owner tightens max_shortfall_bps by 10',
    expected: { write: { kind: PolicyWrite.Applied }, readBack: PolicyReadBack.AsSet },
    writer: PolicyWriter.Owner,
    change: (current) => ({ ...current, maxShortfallBps: current.maxShortfallBps - TIGHTER_SHORTFALL_BPS }),
  },
];
