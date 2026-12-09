import { GuardRefusal } from '@fair-fx/core';
import { looserLimitIn, refuseIn } from './closed-hours-of.ts';
import { CasePolicyKind, WindowPlacement } from './closed-hours.types.ts';
import type { SwapCase } from './matrix-case.types.ts';
import { Expect } from './matrix.types.ts';
import { NOTHING_PAID, USUAL_SWAP } from './usual-swap.constants.ts';
import { atFloor, underFloor } from './venue-amounts.ts';

/**
 * The closed-hours cases: before each swap the owner sets a closed window placed on the latest ledger's
 * clock. The guard refuses a closed market before it prices anything, so those cases set fixed amounts.
 */
export const CLOSED_HOURS_CASES: readonly SwapCase[] = [
  {
    ...USUAL_SWAP,
    rules: ['R10', 'R17'],
    name: 'a refusing closed window that wraps the week, the ledger time in its gap, received at the floor',
    expected: { kind: Expect.Accept },
    policy: { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.WrapsAround, closedHours: refuseIn },
    amounts: { fromEvaluation: atFloor },
  },
  {
    ...USUAL_SWAP,
    rules: ['R10'],
    name: 'the ledger time inside a refusing closed window',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.MarketClosed },
    policy: { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.Around, closedHours: refuseIn },
    amounts: NOTHING_PAID,
  },
  {
    ...USUAL_SWAP,
    rules: ['R17'],
    name: 'a refusing closed window that wraps the week, the ledger time after its start',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.MarketClosed },
    policy: { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.WrapsAfterStart, closedHours: refuseIn },
    amounts: NOTHING_PAID,
  },
  {
    ...USUAL_SWAP,
    rules: ['R17'],
    name: 'a refusing closed window that wraps the week, the ledger time before its end',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.MarketClosed },
    policy: { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.WrapsBeforeEnd, closedHours: refuseIn },
    amounts: NOTHING_PAID,
  },
  {
    ...USUAL_SWAP,
    rules: ['R11'],
    name: 'the ledger time inside a closed window with a limit 100 bps looser, received at its floor',
    expected: { kind: Expect.Accept },
    policy: { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.Around, closedHours: looserLimitIn },
    amounts: { fromEvaluation: atFloor },
  },
  {
    ...USUAL_SWAP,
    rules: ['R11'],
    name: 'the ledger time inside a closed window with a limit 100 bps looser, received 1 unit under its floor',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
    policy: { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.Around, closedHours: looserLimitIn },
    amounts: { fromEvaluation: underFloor },
  },
];
