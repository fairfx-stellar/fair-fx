import { GuardRefusal } from '@fair-fx/core';
import { RUN_MAX_AMOUNT_IN, TOKEN_UNIT } from '../run/index.ts';
import { CaseDirection, CasePayee, CaseVenue, Expect, type RuleCase } from './matrix.types.ts';
import { aboveReference, atFloor, reportsHighPaysLow, takesMore, underFloor } from './venue-amounts.ts';

/** The usual swap: the policy's direction, the listed venue, paid to the user. Each case changes what its rule tests. */
export const USUAL_SWAP = { direction: CaseDirection.Policy, venue: CaseVenue.Listed, payee: CasePayee.User, amountIn: TOKEN_UNIT } as const;

/**
 * The cases of the rule matrix the run checks, in the order it runs them. A passing case that is the
 * usual swap at the floor is the same for several rules, so one swap checks all of them.
 */
export const RULE_CASES: readonly RuleCase[] = [
  {
    ...USUAL_SWAP,
    rules: ['R1', 'R4', 'R6', 'R12', 'R13', 'R19', 'R20'],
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
    amounts: { fixed: { take: TOKEN_UNIT, give: 0n, report: 0n } },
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
];
