import { GuardRefusal, GuardRefusalError, type GuardSwapper } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper, EURC, GUARD_SWAP_ANSWER, USDC } from '@fair-fx/core/testing';
import {
  CaseDirection,
  CaseKind,
  CasePayee,
  CasePolicyKind,
  CaseVenue,
  Expect,
  OracleState,
  runMatrix,
  Verdict,
  type CasePorts,
  type OracleCase,
} from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y', assetIn: USDC.contract, assetOut: EURC.contract },
  user: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y',
  venueId: 'CBR2YHG3V3PLFPE5AKRZB3N3ITYRJVQ4KWXWFM3HKYBVUD3YBEBRD2PD',
  unlistedVenueId: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K',
  thirdParty: 'GC7LH3SDK7YEBQH2JWAQZ4KA4RWC4OMC3T3X2MRUVIVCWXLZJ7QVZMQP',
};
const PRICED: OracleCase = {
  kind: CaseKind.Oracle,
  policy: { kind: CasePolicyKind.Set },
  rules: ['R7', 'R8', 'R9'],
  name: 'a valid oracle price, received at the floor',
  expected: { kind: Expect.Accept },
  oracle: { kind: OracleState.Priced, price: 116_000_000_000_000n, ageSeconds: 870 },
  direction: CaseDirection.Policy,
  venue: CaseVenue.Listed,
  payee: CasePayee.User,
  amountIn: 10_000_000n,
  amounts: { fromEvaluation: ({ floor }) => ({ take: 10_000_000n, give: floor, report: floor }) },
};
const MISSING: OracleCase = {
  ...PRICED,
  rules: ['R8'],
  name: 'the oracle has no price',
  expected: { kind: Expect.Refuse, refusal: GuardRefusal.OracleMissing },
  oracle: { kind: OracleState.Missing },
  amounts: { fixed: { take: 10_000_000n, give: 0n, report: 0n } },
};
const LEDGER_TIME = 1_800_000_000;
const SWAP_AT_READ_FLOOR = { transaction: { hash: 'a'.repeat(64), ledger: 1_000 }, returned: { ...GUARD_SWAP_ANSWER, floor: 915_784_630n } };

describe('runMatrix with oracle cases', () => {
  const ports = (swap: GuardSwapper['swap'], appliedAt = LEDGER_TIME): CasePorts => ({
    guard: buildGuardContract(),
    swapperFor: () => buildGuardSwapper(swap),
    setPolicy: vi.fn<CasePorts['setPolicy']>(),
    removePolicy: vi.fn<CasePorts['removePolicy']>(),
    authRejection: vi.fn<CasePorts['authRejection']>(),
    guardRefusal: vi.fn<CasePorts['guardRefusal']>(),
    ledgerTime: vi.fn<CasePorts['ledgerTime']>().mockResolvedValue(LEDGER_TIME),
    placeOffer: vi.fn<CasePorts['placeOffer']>(),
    floorSwap: vi.fn<CasePorts['floorSwap']>(),
    setOraclePrice: vi.fn<CasePorts['setOraclePrice']>().mockResolvedValue(),
    transactionTime: vi.fn<CasePorts['transactionTime']>().mockResolvedValue(appliedAt),
  });
  const accept = (): ReturnType<GuardSwapper['swap']> => Promise.resolve(SWAP_AT_READ_FLOOR);

  it('sets no price for a case whose oracle has none', async () => {
    const casePorts = ports(() => Promise.reject(new GuardRefusalError(GuardRefusal.OracleMissing)));

    const results = await runMatrix(casePorts, SUBJECT, [MISSING]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Pass]);
    expect(casePorts.setOraclePrice).not.toHaveBeenCalled();
  });

  it('sets the price as of the latest ledger time less the age the case names', async () => {
    const casePorts = ports(accept);

    await runMatrix(casePorts, SUBJECT, [PRICED]);

    expect(casePorts.setOraclePrice).toHaveBeenCalledWith(116_000_000_000_000n, 1_799_999_130n);
  });

  it('passes an accepted swap whose price was exactly max_oracle_age old when it was applied, and reports that age', async () => {
    const results = await runMatrix(ports(accept, 1_800_000_030), SUBJECT, [PRICED]);

    expect(results.map((result) => [result.observed, result.verdict])).toEqual([[expect.stringMatching(/, price 900 s old at the swap$/), Verdict.Pass]]);
  });

  it('fails an accepted swap whose price was older than max_oracle_age when it was applied', async () => {
    const results = await runMatrix(ports(accept, 1_800_000_031), SUBJECT, [PRICED]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Fail]);
  });

  it('keeps a refusal the network applied passing, however old the price was when it was applied', async () => {
    const sent = { hash: 'b'.repeat(64), ledger: 1_000 };
    const stale: OracleCase = { ...MISSING, oracle: PRICED.oracle, expected: { kind: Expect.Refuse, refusal: GuardRefusal.OracleStale } };

    const results = await runMatrix(ports(() => Promise.reject(new GuardRefusalError(GuardRefusal.OracleStale, { sent })), 1_800_000_031), SUBJECT, [stale]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Pass]);
  });
});
