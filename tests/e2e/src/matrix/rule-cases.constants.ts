import { GuardRefusal } from '@fair-fx/core';
import { TOKEN_UNIT } from '../run/index.ts';
import { Expect, type RuleCase } from './matrix.types.ts';

/** The cases of the rule matrix the run checks, in the order it runs them. */
export const RULE_CASES: readonly RuleCase[] = [
  {
    rule: 'R1',
    name: 'received at the floor',
    expected: { kind: Expect.Accept },
    amountIn: TOKEN_UNIT,
    venueAmounts: (floor) => ({ take: TOKEN_UNIT, give: floor, report: floor }),
  },
  {
    rule: 'R1',
    name: 'received 1 unit under the floor',
    expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
    amountIn: TOKEN_UNIT,
    venueAmounts: (floor) => ({ take: TOKEN_UNIT, give: floor - 1n, report: floor - 1n }),
  },
];
