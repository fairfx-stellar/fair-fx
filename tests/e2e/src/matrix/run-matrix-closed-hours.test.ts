import { ClosedHoursKind, GuardRefusal, GuardRefusalError, type GuardContract, type GuardSwapper } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper, GUARD_FLOOR_ANSWER, GUARD_SWAP_ANSWER } from '@fair-fx/core/testing';
import {
  CaseDirection,
  CaseKind,
  CasePayee,
  CasePolicyKind,
  CaseVenue,
  Expect,
  looserLimitIn,
  PolicyWriter,
  runMatrix,
  Verdict,
  WindowPlacement,
  type CasePorts,
  type ClosedHoursPolicy,
  type SwapCase,
} from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GOWNER', assetIn: 'CTOKENIN', assetOut: 'CTOKENOUT' },
  user: 'GOWNER',
  venueId: 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD',
  unlistedVenueId: 'CB77FT5ZIQMEVY7OHB7OUXIJK5TSQI7JMOF3SYEQTURCUBM2OVQ4FH2K',
  thirdParty: 'GTHIRD',
};
// Wednesday 2026-11-25 12:00:00 UTC, second 216000 of the week.
const LEDGER_TIME = 1_795_608_000;
// The fixture's reference with the closed limit, 50 + 100 bps, rounded up.
const CLOSED_FLOOR = 906_580_764n;
const PRICED_CLOSED = { ...GUARD_FLOOR_ANSWER, floor: CLOSED_FLOOR, market_closed: true };
const SENT = { hash: 'c'.repeat(64), ledger: 1_000 };
const LOOSER_AROUND: ClosedHoursPolicy = { kind: CasePolicyKind.ClosedHours, placement: WindowPlacement.Around, closedHours: looserLimitIn };
const LOOSER_IN_WINDOW: SwapCase = {
  kind: CaseKind.Swap,
  rules: ['R11'],
  name: 'inside a closed window with a looser limit, received at its floor',
  expected: { kind: Expect.Accept },
  policy: LOOSER_AROUND,
  direction: CaseDirection.Policy,
  venue: CaseVenue.Listed,
  payee: CasePayee.User,
  amountIn: 10_000_000n,
  amounts: { fromEvaluation: ({ floor }) => ({ take: 10_000_000n, give: floor, report: floor }) },
};

describe('runMatrix with closed hours', () => {
  const ports = (floor: unknown, swap: GuardSwapper['swap'], overrides: Partial<CasePorts> = {}): CasePorts => ({
    guard: buildGuardContract({ floor: vi.fn<GuardContract['floor']>().mockResolvedValue(floor) }),
    swapperFor: () => buildGuardSwapper(swap),
    setPolicy: vi.fn<CasePorts['setPolicy']>().mockResolvedValue(SENT),
    removePolicy: vi.fn<CasePorts['removePolicy']>(),
    authRejection: vi.fn<CasePorts['authRejection']>(),
    guardRefusal: vi.fn<CasePorts['guardRefusal']>(),
    ledgerTime: vi.fn<CasePorts['ledgerTime']>().mockResolvedValue(LEDGER_TIME),
    placeOffer: vi.fn<CasePorts['placeOffer']>(),
    floorSwap: vi.fn<CasePorts['floorSwap']>(),
    setOraclePrice: vi.fn<CasePorts['setOraclePrice']>(),
    transactionTime: vi.fn<CasePorts['transactionTime']>(),
    ...overrides,
  });
  const swapAtClosedFloor = (): ReturnType<GuardSwapper['swap']> =>
    Promise.resolve({ transaction: SENT, returned: { ...GUARD_SWAP_ANSWER, floor: CLOSED_FLOOR, market_closed: true } });

  it('has the owner set the closed hours around the ledger time before the swap', async () => {
    const setPolicy = vi.fn<CasePorts['setPolicy']>().mockResolvedValue(SENT);
    const swap = vi.fn(swapAtClosedFloor);

    const results = await runMatrix(ports(PRICED_CLOSED, swap, { setPolicy }), SUBJECT, [LOOSER_IN_WINDOW]);

    const closedHours = { kind: ClosedHoursKind.Limit, window: { start: 215_400, end: 216_600 }, maxShortfallBps: 150 };
    expect(setPolicy).toHaveBeenCalledWith(PolicyWriter.Owner, SUBJECT.key, expect.objectContaining({ closedHours }));
    expect(setPolicy.mock.invocationCallOrder[0]).toBeLessThan(swap.mock.invocationCallOrder[0] ?? 0);
    expect(results).toMatchObject([{ verdict: Verdict.Pass }]);
  });

  it.each([
    ['as open', { ...PRICED_CLOSED, market_closed: false }, 'priced market open, floor 90.6580764, not market closed, floor 90.6580764'],
    ['with the normal limit', { ...GUARD_FLOOR_ANSWER, market_closed: true }, 'priced market closed, floor 91.5784630, not market closed, floor 90.6580764'],
  ])('fails the case without swapping when the guard prices it %s', async (_, floor, observed) => {
    const swap = vi.fn(swapAtClosedFloor);

    const results = await runMatrix(ports(floor, swap), SUBJECT, [LOOSER_IN_WINDOW]);

    expect(swap).not.toHaveBeenCalled();
    expect(results).toMatchObject([{ observed, verdict: Verdict.Fail }]);
  });

  it('sets nothing and records an error when the closed limit equals the normal one', async () => {
    const setPolicy = vi.fn<CasePorts['setPolicy']>().mockResolvedValue(SENT);
    const sameLimit: SwapCase = {
      ...LOOSER_IN_WINDOW,
      policy: { ...LOOSER_AROUND, closedHours: (window) => ({ kind: ClosedHoursKind.Limit, window, maxShortfallBps: 50 }) },
    };

    const results = await runMatrix(ports(PRICED_CLOSED, () => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor)), { setPolicy }), SUBJECT, [sameLimit]);

    expect(setPolicy).not.toHaveBeenCalled();
    expect(results).toMatchObject([
      { observed: 'error: the closed limit equals the normal one, so the floor cannot show which applied', verdict: Verdict.Error },
    ]);
  });
});
