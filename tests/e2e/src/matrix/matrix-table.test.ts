import { matrixTable, Verdict } from '@fair-fx/e2e';

describe('matrixTable', () => {
  it('writes one Markdown row per case under the header, escaping a pipe inside a cell', () => {
    const results = [
      { rules: 'R1, R19', name: 'received at the floor', expected: 'accepted', observed: 'accepted: received 0.918, floor 0.918', verdict: Verdict.Pass, transaction: 'a'.repeat(64) },
      { rules: 'R1', name: 'received 1 unit under the floor', expected: 'refused: BelowFloor', observed: 'error: a | b', verdict: Verdict.Error, transaction: undefined },
    ];

    const table = matrixTable(results);

    expect(table).toBe(
      [
        '| Rules | Case | Expected | Observed | Verdict | Transaction |',
        '| --- | --- | --- | --- | --- | --- |',
        `| R1, R19 | received at the floor | accepted | accepted: received 0.918, floor 0.918 | pass | ${'a'.repeat(64)} |`,
        '| R1 | received 1 unit under the floor | refused: BelowFloor | error: a \\| b | error |  |',
      ].join('\n'),
    );
  });
});
