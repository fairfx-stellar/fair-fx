import { GuardRefusal } from '@fair-fx/core';
import { caseVerdict, Expect, Verdict } from '@fair-fx/e2e';

const ACCEPT = { kind: Expect.Accept } as const;
const REFUSE_BELOW_FLOOR = { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor } as const;
const RECEIPT = {
  value: {
    result: { spent: 10_000_000n, received: 9_180_000n, refOut: 9_200_000n, floor: 9_180_000n, oracleTime: 1_796_785_200n, marketClosed: false },
    transaction: { hash: 'a'.repeat(64), ledger: 1_000 },
  },
};

describe('caseVerdict', () => {
  it.each([
    ['an accepted swap the case expects', ACCEPT, RECEIPT, Verdict.Pass],
    ['a refusal where the case expects the swap', ACCEPT, { refusal: GuardRefusal.BelowFloor }, Verdict.Fail],
    ['the refusal the case expects', REFUSE_BELOW_FLOOR, { refusal: GuardRefusal.BelowFloor }, Verdict.Pass],
    ['another refusal than the one the case expects', REFUSE_BELOW_FLOOR, { refusal: GuardRefusal.OverSpent }, Verdict.Fail],
    ['a swap the case expects refused', REFUSE_BELOW_FLOOR, RECEIPT, Verdict.Fail],
  ])('judges %s', (_, expected, outcome, verdict) => {
    expect(caseVerdict(expected, outcome, false)).toBe(verdict);
  });

  it('calls a case inconclusive when the floor moved, even when the outcome is the expected one', () => {
    expect(caseVerdict(REFUSE_BELOW_FLOOR, { refusal: GuardRefusal.BelowFloor }, true)).toBe(Verdict.Inconclusive);
  });
});
