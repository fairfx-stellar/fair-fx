import { GuardRefusal, GuardRefusalError, type GuardContract, type GuardSwapper } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper, GUARD_FLOOR_ANSWER, GUARD_SWAP_ANSWER, EURC, USDC } from '@fair-fx/core/testing';
import { Expect, runMatrix, Verdict, type CasePorts, type RuleCase } from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y', assetIn: USDC.contract, assetOut: EURC.contract },
  user: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
  venueId: 'CBR2YHG3V3PLFPE5AKRZB3N3ITYRJVQ4KWXWFM3HKYBVUD3YBEBRD2PD',
};
const AT_FLOOR: RuleCase = {
  rule: 'R1',
  name: 'received at the floor',
  expected: { kind: Expect.Accept },
  amountIn: 10_000_000n,
  venueAmounts: (floor) => ({ take: 10_000_000n, give: floor, report: floor }),
};
const UNDER_FLOOR: RuleCase = {
  ...AT_FLOOR,
  name: 'received 1 unit under the floor',
  expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
};
const SWAP_AT_READ_FLOOR = { transaction: { hash: 'a'.repeat(64), ledger: 1_000 }, returned: { ...GUARD_SWAP_ANSWER, floor: 915_784_630n } };
const MOVED_FLOOR = { ...GUARD_FLOOR_ANSWER, floor: 915_784_631n };

describe('runMatrix', () => {
  const ports = (swap: GuardSwapper['swap'], floor?: GuardContract['floor']): CasePorts => ({
    guard: buildGuardContract(floor === undefined ? {} : { floor }),
    swapperFor: () => buildGuardSwapper(swap),
  });

  it('passes a swap the guard accepted at the floor it read just before', async () => {
    const results = await runMatrix(ports(() => Promise.resolve(SWAP_AT_READ_FLOOR)), SUBJECT, [AT_FLOOR]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Pass]);
  });

  it('calls an accepted swap inconclusive when its floor is not the one read before', async () => {
    const results = await runMatrix(ports(() => Promise.resolve({ ...SWAP_AT_READ_FLOOR, returned: GUARD_SWAP_ANSWER })), SUBJECT, [AT_FLOOR]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Inconclusive]);
  });

  it('calls a refusal inconclusive when the floor read after it differs from the one before', async () => {
    const floor = vi.fn<GuardContract['floor']>().mockResolvedValueOnce(GUARD_FLOOR_ANSWER).mockResolvedValueOnce(MOVED_FLOOR);
    const refuse = (): Promise<never> => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor));

    const results = await runMatrix(ports(refuse, floor), SUBJECT, [UNDER_FLOOR]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Inconclusive]);
  });

  it('records a case that throws as an error and runs the next case', async () => {
    const swap = vi.fn<GuardSwapper['swap']>().mockRejectedValueOnce(new Error('RPC unreachable')).mockResolvedValueOnce(SWAP_AT_READ_FLOOR);

    const results = await runMatrix(ports(swap), SUBJECT, [AT_FLOOR, AT_FLOOR]);

    expect(results.map((result) => [result.verdict, result.observed])).toEqual([
      [Verdict.Error, 'error: RPC unreachable'],
      [Verdict.Pass, 'accepted: received 91.6784138, floor 91.5784630'],
    ]);
  });
});
