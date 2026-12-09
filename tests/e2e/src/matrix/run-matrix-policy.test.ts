import { GuardRefusal, GuardRefusalError, type GuardContract, type GuardPolicy } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper, GUARD_POLICY_ANSWER } from '@fair-fx/core/testing';
import {
  CaseDirection,
  CaseKind,
  CasePayee,
  CasePolicyKind,
  CaseVenue,
  Expect,
  PolicyReadBack,
  PolicyWrite,
  PolicyWriter,
  runMatrix,
  Verdict,
  type CasePorts,
  type PolicyCase,
  type SwapCase,
} from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GOWNER', assetIn: 'CTOKENIN', assetOut: 'CTOKENOUT' },
  user: 'GOWNER',
  venueId: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
  unlistedVenueId: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K',
  thirdParty: 'GTHIRD',
};
const SENT = { hash: 'c'.repeat(64), ledger: 1_000 };
const WITH_UNLISTED = { ...GUARD_POLICY_ANSWER, venues: [...GUARD_POLICY_ANSWER.venues, SUBJECT.unlistedVenueId] };
const OTHER_LISTS_VENUE: PolicyCase = {
  kind: CaseKind.PolicyWrite,
  rules: ['R14'],
  name: 'another account lists the unlisted venue',
  expected: { write: { kind: PolicyWrite.AuthRejected }, readBack: PolicyReadBack.Unchanged },
  writer: PolicyWriter.Other,
  change: (current, subject) => ({ ...current, venues: [...current.venues, subject.unlistedVenueId] }),
};
const OWNER_TIGHTENS: PolicyCase = {
  ...OTHER_LISTS_VENUE,
  name: 'the owner tightens max_shortfall_bps',
  expected: { write: { kind: PolicyWrite.Applied }, readBack: PolicyReadBack.AsSet },
  writer: PolicyWriter.Owner,
  change: (current) => ({ ...current, maxShortfallBps: 40 }),
};
const WITHOUT_POLICY: SwapCase = {
  kind: CaseKind.Swap,
  rules: ['R3'],
  name: 'swapped after the owner removed the policy',
  expected: { kind: Expect.Refuse, refusal: GuardRefusal.NoPolicy },
  policy: { kind: CasePolicyKind.Removed },
  direction: CaseDirection.Policy,
  venue: CaseVenue.Listed,
  payee: CasePayee.User,
  amountIn: 10_000_000n,
  amounts: { fixed: { take: 10_000_000n, give: 0n, report: 0n } },
};

describe('runMatrix with policy writes', () => {
  const ports = (readBack: unknown, overrides: Partial<CasePorts> = {}): CasePorts => ({
    guard: buildGuardContract({
      getPolicy: vi.fn<GuardContract['getPolicy']>().mockResolvedValueOnce(GUARD_POLICY_ANSWER).mockResolvedValueOnce(readBack),
    }),
    swapperFor: () => buildGuardSwapper(() => Promise.reject(new GuardRefusalError(GuardRefusal.NoPolicy))),
    setPolicy: vi.fn<CasePorts['setPolicy']>().mockResolvedValue(SENT),
    removePolicy: vi.fn<CasePorts['removePolicy']>().mockResolvedValue(SENT),
    authRejection: vi.fn<CasePorts['authRejection']>().mockResolvedValue(undefined),
    guardRefusal: vi.fn<CasePorts['guardRefusal']>().mockReturnValue(undefined),
    ledgerTime: vi.fn<CasePorts['ledgerTime']>(),
    placeOffer: vi.fn<CasePorts['placeOffer']>(),
    floorSwap: vi.fn<CasePorts['floorSwap']>(),
    setOraclePrice: vi.fn<CasePorts['setOraclePrice']>(),
    transactionTime: vi.fn<CasePorts['transactionTime']>(),
    ...overrides,
  });

  it('passes a write by another account that the network failed for authorization, the policy unchanged', async () => {
    const rejected = { setPolicy: vi.fn<CasePorts['setPolicy']>().mockRejectedValue(new Error('failed')), authRejection: vi.fn<CasePorts['authRejection']>().mockResolvedValue(SENT) };

    const results = await runMatrix(ports(GUARD_POLICY_ANSWER, rejected), SUBJECT, [OTHER_LISTS_VENUE]);

    expect(results).toMatchObject([{ observed: 'auth error, policy unchanged', verdict: Verdict.Pass, transaction: SENT.hash }]);
  });

  it('fails a write by another account that the network applied', async () => {
    const results = await runMatrix(ports(WITH_UNLISTED), SUBJECT, [OTHER_LISTS_VENUE]);

    expect(results).toMatchObject([{ observed: 'applied, policy read back as set', verdict: Verdict.Fail }]);
  });

  it('sends the changed policy as the writer the case names', async () => {
    const setPolicy = vi.fn<CasePorts['setPolicy']>().mockResolvedValue(SENT);

    await runMatrix(ports(WITH_UNLISTED, { setPolicy }), SUBJECT, [OTHER_LISTS_VENUE]);

    expect(setPolicy).toHaveBeenCalledWith(PolicyWriter.Other, SUBJECT.key, expect.objectContaining({ venues: WITH_UNLISTED.venues }));
  });

  it.each([
    ['passes', { ...GUARD_POLICY_ANSWER, max_shortfall_bps: 40 }, 'applied, policy read back as set', Verdict.Pass],
    ['fails', GUARD_POLICY_ANSWER, 'applied, policy unchanged', Verdict.Fail],
    ['fails', { ...GUARD_POLICY_ANSWER, max_shortfall_bps: 45 }, 'applied, policy read back as neither', Verdict.Fail],
  ])('%s the owner\'s write when the guard then reads back %s', async (_, readBack, observed, verdict) => {
    const results = await runMatrix(ports(readBack), SUBJECT, [OWNER_TIGHTENS]);

    expect(results).toMatchObject([{ observed, verdict }]);
  });

  it('records a write that failed for another reason than authorization as an error', async () => {
    const failing = { setPolicy: vi.fn<CasePorts['setPolicy']>().mockRejectedValue(new Error('RPC unreachable')) };

    const results = await runMatrix(ports(GUARD_POLICY_ANSWER, failing), SUBJECT, [OWNER_TIGHTENS]);

    expect(results).toMatchObject([
      { expected: 'applied, policy read back as set', observed: 'error: RPC unreachable', verdict: Verdict.Error, transaction: undefined },
    ]);
  });

  it.each([
    ['there is no policy to change', OWNER_TIGHTENS, null, 'error: fx_guard has no policy for the case to change'],
    [
      'the case changes nothing',
      { ...OWNER_TIGHTENS, change: (current: GuardPolicy) => current },
      GUARD_POLICY_ANSWER,
      'error: the case sets the policy already in force, so its read back proves nothing',
    ],
  ])('sends no write and records an error when %s', async (_, write, current, observed) => {
    const setPolicy = vi.fn<CasePorts['setPolicy']>().mockResolvedValue(SENT);
    const guard = buildGuardContract({ getPolicy: () => Promise.resolve(current) });

    const results = await runMatrix({ ...ports(current, { setPolicy }), guard }, SUBJECT, [write]);

    expect(setPolicy).not.toHaveBeenCalled();
    expect(results).toMatchObject([{ observed, verdict: Verdict.Error }]);
  });

  it('has the owner remove the policy before a case that swaps without it', async () => {
    const swap = vi.fn(() => Promise.reject(new GuardRefusalError(GuardRefusal.NoPolicy)));
    const removePolicy = vi.fn<CasePorts['removePolicy']>().mockResolvedValue(SENT);

    const results = await runMatrix({ ...ports(null, { removePolicy }), swapperFor: () => buildGuardSwapper(swap) }, SUBJECT, [WITHOUT_POLICY]);

    expect(removePolicy).toHaveBeenCalledWith(SUBJECT.key);
    expect(removePolicy.mock.invocationCallOrder[0]).toBeLessThan(swap.mock.invocationCallOrder[0] ?? 0);
    expect(results).toMatchObject([{ verdict: Verdict.Pass }]);
  });
});
