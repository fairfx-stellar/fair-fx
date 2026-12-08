import { policySetLines } from '@fair-fx/cli';
import { ClosedHoursKind, Direction, GuardRefusal } from '@fair-fx/sdk';
import { buildGuardPolicy, buildPair } from '@fair-fx/sdk/testing';

describe('policySetLines', () => {
  it('prints the transaction of a refusal the network applied, not that nothing was sent', () => {
    const pair = buildPair();
    const report = {
      pair,
      direction: Direction.BaseToQuote,
      owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
      input: pair.base,
      output: pair.quote,
      policy: buildGuardPolicy({ closedHours: { kind: ClosedHoursKind.None } }),
      outcome: { refusal: GuardRefusal.InvalidPolicy, sent: { hash: 'b'.repeat(64), ledger: 1_234_568 } },
    };

    const lines = policySetLines(report);

    expect(lines.at(-1)).toBe(
      `REFUSED: InvalidPolicy in ledger 1234568, transaction ${'b'.repeat(64)}: the fee was paid, nothing else changed`,
    );
  });
});
