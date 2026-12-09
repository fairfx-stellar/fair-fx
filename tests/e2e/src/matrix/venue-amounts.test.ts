import { aboveReference, atFloor, reportsHighPaysLow, takesMore, underFloor } from '@fair-fx/e2e';

const EVALUATION = { refOut: 920_000_000n, floor: 915_400_000n, oracleTime: 1_796_785_200n, marketClosed: false };

describe('venue amounts', () => {
  it.each([
    ['at the floor', atFloor, { take: 1_000_000_000n, give: 915_400_000n, report: 915_400_000n }],
    ['1 unit under the floor', underFloor, { take: 1_000_000_000n, give: 915_399_999n, report: 915_399_999n }],
    ['2 percent above the reference', aboveReference, { take: 1_000_000_000n, give: 938_400_000n, report: 938_400_000n }],
    ['under the floor, reporting twice the reference', reportsHighPaysLow, { take: 1_000_000_000n, give: 915_399_999n, report: 1_840_000_000n }],
    ['the floor, taking 1 unit more', takesMore, { take: 1_000_000_001n, give: 915_400_000n, report: 915_400_000n }],
  ])('pays %s', (_, amounts, expected) => {
    expect(amounts(EVALUATION, 1_000_000_000n)).toEqual(expected);
  });
});
