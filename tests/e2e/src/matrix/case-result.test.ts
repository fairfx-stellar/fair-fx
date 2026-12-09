import { GuardRefusal } from '@fair-fx/core';
import { caseResult, errorCaseResult, Expect, Verdict, type RuleCase } from '@fair-fx/e2e';

const RULE_CASE: RuleCase = {
  rule: 'R1',
  name: 'received 1 unit under the floor',
  expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
  amountIn: 10_000_000n,
  venueAmounts: (floor) => ({ take: 10_000_000n, give: floor - 1n, report: floor - 1n }),
};

describe('caseResult', () => {
  it('shows what arrived against the floor, with the transaction', () => {
    const outcome = {
      value: {
        result: { spent: 10_000_000n, received: 9_180_000n, refOut: 9_200_000n, floor: 9_179_999n, oracleTime: 1n, marketClosed: false },
        transaction: { hash: 'a'.repeat(64), ledger: 1_000 },
      },
    };

    const result = caseResult(RULE_CASE, outcome, false);

    expect(result).toEqual({
      rule: 'R1',
      name: 'received 1 unit under the floor',
      expected: 'refused: BelowFloor',
      observed: 'accepted: received 0.9180000, floor 0.9179999',
      verdict: Verdict.Fail,
      transaction: 'a'.repeat(64),
    });
  });

  it.each([
    ['in simulation, with nothing sent', { refusal: GuardRefusal.BelowFloor }, 'refused: BelowFloor, in simulation, nothing sent', undefined],
    [
      'by the network, with the transaction',
      { refusal: GuardRefusal.BelowFloor, sent: { hash: 'b'.repeat(64), ledger: 1_000 } },
      'refused: BelowFloor, by the network, fee paid',
      'b'.repeat(64),
    ],
  ])('tells a refusal %s', (_, outcome, observed, transaction) => {
    const result = caseResult(RULE_CASE, outcome, false);

    expect(result).toMatchObject({ observed, transaction });
  });
});

describe('errorCaseResult', () => {
  it('records the error as the observation, with no verdict on the guard', () => {
    const result = errorCaseResult(RULE_CASE, new Error('friendbot is down'));

    expect(result).toMatchObject({ observed: 'error: friendbot is down', verdict: Verdict.Error, transaction: undefined });
  });
});
