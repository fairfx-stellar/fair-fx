import { GuardRefusal } from '@fair-fx/core';
import { RUN_MAX_AMOUNT_IN } from '../run/index.ts';
import { CLOSED_HOURS_CASES } from './closed-hours-cases.constants.ts';
import { CasePolicyKind } from './closed-hours.types.ts';
import { CaseDirection, CaseVenue, CasePayee, type MatrixCase } from './matrix-case.types.ts';
import { Expect } from './matrix.types.ts';
import { PATH_PAYMENT_CASES } from './path-payment-cases.constants.ts';
import { POLICY_WRITE_CASES } from './policy-write-cases.constants.ts';
import { NOTHING_PAID, USUAL_SWAP } from './usual-swap.constants.ts';
import { aboveReference, atFloor, reportsHighPaysLow, takesMore, underFloor } from './venue-amounts.ts';

/**
 * The cases of the rule matrix the run checks, in the order it runs them. A passing case that is the
 * usual swap at the floor is the same for several rules, so one swap checks all of them. The Mode B swaps
 * follow the Mode A ones. The cases that change the policy come after the swaps under the run's policy:
 * closed hours, then policy writes, and the case that removes the policy comes last.
 */
export const RULE_CASES: readonly MatrixCase[] = [
  {
    ...USUAL_SWAP,
    rules: ['R1', 'R3', 'R4', 'R6', 'R12', 'R13', 'R19', 'R20'],
    name: 'the usual swap, received at the floor',
    expected: { kind: Expect.Accept },
    amounts: { fromEvaluation: atFloor },
  },
  {
    ...USUAL_SWAP,
    rules: ['R1', 'R19'],
    name: 'received 1 unit under the floor',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
    amounts: { fromEvaluation: underFloor },
  },
  {
    ...USUAL_SWAP,
    rules: ['R2'],
    name: 'received 2 percent above the reference',
    expected: { kind: Expect.Accept },
    amounts: { fromEvaluation: aboveReference },
  },
  {
    ...USUAL_SWAP,
    rules: ['R4'],
    name: 'swapped in the direction that has no policy',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.NoPolicy },
    direction: CaseDirection.Reverse,
    amounts: NOTHING_PAID,
  },
  {
    ...USUAL_SWAP,
    rules: ['R5'],
    name: 'amount in at max_amount_in',
    expected: { kind: Expect.Accept },
    amountIn: RUN_MAX_AMOUNT_IN,
    amounts: { fromEvaluation: atFloor },
  },
  {
    ...USUAL_SWAP,
    rules: ['R5'],
    name: 'amount in 1 unit above max_amount_in',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.AmountOutOfRange },
    amountIn: RUN_MAX_AMOUNT_IN + 1n,
    amounts: { fixed: { take: RUN_MAX_AMOUNT_IN + 1n, give: 0n, report: 0n } },
  },
  {
    ...USUAL_SWAP,
    rules: ['R5'],
    name: 'amount in zero',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.AmountOutOfRange },
    amountIn: 0n,
    amounts: { fixed: { take: 0n, give: 0n, report: 0n } },
  },
  {
    ...USUAL_SWAP,
    rules: ['R6'],
    name: 'a venue the policy does not list, paying the floor',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.VenueNotAllowed },
    venue: CaseVenue.Unlisted,
    amounts: { fromEvaluation: atFloor },
  },
  {
    ...USUAL_SWAP,
    rules: ['R12'],
    name: 'the venue reports twice the reference and pays 1 unit under the floor',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
    amounts: { fromEvaluation: reportsHighPaysLow },
  },
  {
    ...USUAL_SWAP,
    rules: ['R13'],
    name: 'the venue takes 1 unit more than amount_in',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.OverSpent },
    amounts: { fromEvaluation: takesMore },
  },
  {
    ...USUAL_SWAP,
    rules: ['R20'],
    name: 'the venue pays the floor to a third account',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
    payee: CasePayee.ThirdParty,
    amounts: { fromEvaluation: atFloor },
  },
  ...PATH_PAYMENT_CASES,
  ...CLOSED_HOURS_CASES,
  ...POLICY_WRITE_CASES,
  {
    ...USUAL_SWAP,
    rules: ['R3'],
    name: 'swapped after the owner removed the policy',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.NoPolicy },
    policy: { kind: CasePolicyKind.Removed },
    amounts: NOTHING_PAID,
  },
];
