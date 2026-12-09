import { GuardRefusal, GuardRefusalError, type GuardContract, type GuardSwapper } from '@fair-fx/core';
import { scValToNative } from '@stellar/stellar-sdk';
import { buildGuardContract, buildGuardSwapper, EURC, GUARD_FLOOR_ANSWER, GUARD_SWAP_ANSWER, USDC } from '@fair-fx/core/testing';
import { CaseDirection, CaseKind, CasePayee, CasePolicyKind, CaseVenue, Expect, runMatrix, Verdict, type CasePorts, type SwapCase } from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y', assetIn: USDC.contract, assetOut: EURC.contract },
  user: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
  venueId: 'CBR2YHG3V3PLFPE5AKRZB3N3ITYRJVQ4KWXWFM3HKYBVUD3YBEBRD2PD',
  unlistedVenueId: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K',
  thirdParty: 'GC7LH3SDK7YEBQH2JWAQZ4KA4RWC4OMC3T3X2MRUVIVCWXLZJ7QVZMQP',
};
const AT_FLOOR: SwapCase = {
  kind: CaseKind.Swap,
  policy: { kind: CasePolicyKind.Set },
  rules: ['R1'],
  name: 'received at the floor',
  expected: { kind: Expect.Accept },
  direction: CaseDirection.Policy,
  venue: CaseVenue.Listed,
  payee: CasePayee.User,
  amountIn: 10_000_000n,
  amounts: { fromEvaluation: ({ floor }) => ({ take: 10_000_000n, give: floor, report: floor }) },
};
const UNDER_FLOOR: SwapCase = {
  ...AT_FLOOR,
  name: 'received 1 unit under the floor',
  expected: { kind: Expect.Refuse, refusal: GuardRefusal.BelowFloor },
};
const NO_POLICY: SwapCase = {
  ...AT_FLOOR,
  rules: ['R4'],
  name: 'swapped in the direction that has no policy',
  expected: { kind: Expect.Refuse, refusal: GuardRefusal.NoPolicy },
  direction: CaseDirection.Reverse,
  amounts: { fixed: { take: 10_000_000n, give: 0n, report: 0n } },
};
const SWAP_AT_READ_FLOOR = { transaction: { hash: 'a'.repeat(64), ledger: 1_000 }, returned: { ...GUARD_SWAP_ANSWER, floor: 915_784_630n } };
const MOVED_FLOOR = { ...GUARD_FLOOR_ANSWER, floor: 915_784_631n };

describe('runMatrix', () => {
  const ports = (swap: GuardSwapper['swap'], floor?: GuardContract['floor']): CasePorts => ({
    guard: buildGuardContract(floor === undefined ? {} : { floor }),
    swapperFor: () => buildGuardSwapper(swap),
    setPolicy: vi.fn<CasePorts['setPolicy']>(),
    removePolicy: vi.fn<CasePorts['removePolicy']>(),
    authRejection: vi.fn<CasePorts['authRejection']>(),
    guardRefusal: vi.fn<CasePorts['guardRefusal']>(),
    ledgerTime: vi.fn<CasePorts['ledgerTime']>(),
    placeOffer: vi.fn<CasePorts['placeOffer']>(),
    floorSwap: vi.fn<CasePorts['floorSwap']>(),
    setOraclePrice: vi.fn<CasePorts['setOraclePrice']>(),
    transactionTime: vi.fn<CasePorts['transactionTime']>(),
  });
  const refuse = (refusal: GuardRefusal) => (): Promise<never> => Promise.reject(new GuardRefusalError(refusal));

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

    const results = await runMatrix(ports(refuse(GuardRefusal.BelowFloor), floor), SUBJECT, [UNDER_FLOOR]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Inconclusive]);
  });

  it('reads no floor for a case with fixed amounts, so a guard that refuses to price it can still pass it', async () => {
    const floor = refuse(GuardRefusal.NoPolicy);

    const results = await runMatrix(ports(refuse(GuardRefusal.NoPolicy), floor), SUBJECT, [NO_POLICY]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Pass]);
  });

  it('swaps a reverse case in the direction opposite to the policy', async () => {
    const swap = vi.fn(refuse(GuardRefusal.NoPolicy));

    await runMatrix(ports(swap), SUBJECT, [NO_POLICY]);

    expect(swap).toHaveBeenCalledWith({
      key: { owner: SUBJECT.key.owner, assetIn: EURC.contract, assetOut: USDC.contract },
      user: SUBJECT.user,
      amountIn: 10_000_000n,
    });
  });

  it('has the venue pay the third account, from the venue the case picks, when the case says', async () => {
    const swapperFor = vi.fn<CasePorts['swapperFor']>(() => buildGuardSwapper(() => Promise.resolve(SWAP_AT_READ_FLOOR)));
    const swap = { ...AT_FLOOR, venue: CaseVenue.Unlisted, payee: CasePayee.ThirdParty };

    await runMatrix({ ...ports(refuse(GuardRefusal.NoPolicy)), swapperFor }, SUBJECT, [swap]);

    const call = swapperFor.mock.lastCall?.[0]({ key: SUBJECT.key, user: SUBJECT.user, amountIn: 10_000_000n });
    expect(call?.venue).toBe(SUBJECT.unlistedVenueId);
    expect(call?.args.slice(0, 2).map((arg): unknown => scValToNative(arg))).toEqual([SUBJECT.user, SUBJECT.thirdParty]);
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
