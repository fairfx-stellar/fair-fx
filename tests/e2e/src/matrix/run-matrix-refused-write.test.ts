import { GuardRefusal, GuardRefusalError, type GuardContract } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper, GUARD_POLICY_ANSWER } from '@fair-fx/core/testing';
import { CaseKind, PolicyReadBack, PolicyWrite, PolicyWriter, runMatrix, Verdict, withSameLimitIn, type CasePorts, type PolicyCase } from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GOWNER', assetIn: 'CTOKENIN', assetOut: 'CTOKENOUT' },
  user: 'GOWNER',
  venueId: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
  unlistedVenueId: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K',
  thirdParty: 'GTHIRD',
};
const EMPTY_WINDOW: PolicyCase = {
  kind: CaseKind.PolicyWrite,
  rules: ['R18'],
  name: 'the owner sets a closed window with start equal to end',
  expected: { write: { kind: PolicyWrite.Refused, refusal: GuardRefusal.InvalidPolicy }, readBack: PolicyReadBack.Unchanged },
  writer: PolicyWriter.Owner,
  change: (current) => withSameLimitIn({ start: 3_600, end: 3_600 }, current),
};

describe('runMatrix with a policy write the guard refuses', () => {
  it.each([
    ['passes', GuardRefusal.InvalidPolicy, 'refused: InvalidPolicy, policy unchanged', Verdict.Pass],
    ['fails', GuardRefusal.InvalidAsset, 'refused: InvalidAsset, policy unchanged', Verdict.Fail],
  ])('%s a write the guard refused with %s', async (_, refusal, observed, verdict) => {
    const ports: CasePorts = {
      guard: buildGuardContract({ getPolicy: vi.fn<GuardContract['getPolicy']>().mockResolvedValue(GUARD_POLICY_ANSWER) }),
      swapperFor: () => buildGuardSwapper(() => Promise.reject(new GuardRefusalError(GuardRefusal.NoPolicy))),
      setPolicy: vi.fn<CasePorts['setPolicy']>().mockRejectedValue(new Error('simulation failed')),
      removePolicy: vi.fn<CasePorts['removePolicy']>(),
      authRejection: vi.fn<CasePorts['authRejection']>().mockResolvedValue(undefined),
      guardRefusal: vi.fn<CasePorts['guardRefusal']>().mockReturnValue(new GuardRefusalError(refusal)),
      ledgerTime: vi.fn<CasePorts['ledgerTime']>(),
      placeOffer: vi.fn<CasePorts['placeOffer']>(),
      floorSwap: vi.fn<CasePorts['floorSwap']>(),
      setOraclePrice: vi.fn<CasePorts['setOraclePrice']>(),
      transactionTime: vi.fn<CasePorts['transactionTime']>(),
    };

    const results = await runMatrix(ports, SUBJECT, [EMPTY_WINDOW]);

    expect(results).toMatchObject([{ expected: 'refused: InvalidPolicy, policy unchanged', observed, verdict, transaction: undefined }]);
  });
});
