import { GuardRefusal, type GuardContract } from '@fair-fx/core';
import { buildGuardContract, buildGuardSwapper, GUARD_FLOOR_ANSWER } from '@fair-fx/core/testing';
import type { SwapOutcome } from '@fair-fx/sdk';
import { CaseKind, PathPaymentResult, runMatrix, Verdict, type CasePorts, type PathPaymentCase } from '@fair-fx/e2e';

const SUBJECT = {
  key: { owner: 'GOWNER', assetIn: 'CTOKENIN', assetOut: 'CTOKENOUT' },
  user: 'GOWNER',
  venueId: 'CVENUE',
  unlistedVenueId: 'CUNLISTED',
  thirdParty: 'GTHIRD',
};
const SENT = { hash: 'd'.repeat(64), ledger: 2_000 };
const MOVED_UNDER_FLOOR: PathPaymentCase = {
  kind: CaseKind.PathPayment,
  rules: ['R16'],
  name: 'quoted at the floor, moved 1 unit under it before the payment',
  expected: PathPaymentResult.UnderDestMin,
  amountIn: 10_000_000n,
  quotedOffset: 0n,
  movedOffset: -1n,
};
const PAID: SwapOutcome = {
  swap: {
    spent: '1',
    received: '91.578463',
    floor: { refOut: '92.0386562', floor: '91.578463', limitBps: 50, oracleTime: 1_796_715_000, marketClosed: false },
    shortfallBps: 50n,
    transaction: SENT,
  },
};
const FAILED_AT_DEST_MIN: SwapOutcome = { refusal: GuardRefusal.BelowFloor, sent: SENT };
const CHECK_REFUSED: SwapOutcome = { refusal: GuardRefusal.BelowFloor };

describe('runMatrix with a Mode B swap', () => {
  const ports = (outcome: SwapOutcome, overrides: Partial<CasePorts> = {}): CasePorts => ({
    guard: buildGuardContract(),
    swapperFor: () => buildGuardSwapper(),
    setPolicy: vi.fn<CasePorts['setPolicy']>(),
    removePolicy: vi.fn<CasePorts['removePolicy']>(),
    authRejection: vi.fn<CasePorts['authRejection']>(),
    guardRefusal: vi.fn<CasePorts['guardRefusal']>(),
    ledgerTime: vi.fn<CasePorts['ledgerTime']>(),
    placeOffer: vi.fn<CasePorts['placeOffer']>().mockResolvedValue(undefined),
    floorSwap: vi.fn<CasePorts['floorSwap']>().mockResolvedValue(outcome),
    setOraclePrice: vi.fn<CasePorts['setOraclePrice']>(),
    transactionTime: vi.fn<CasePorts['transactionTime']>(),
    ...overrides,
  });

  it.each([
    ['passes', FAILED_AT_DEST_MIN, Verdict.Pass],
    ['fails', PAID, Verdict.Fail],
    ['fails', CHECK_REFUSED, Verdict.Fail],
  ])('%s a case expecting the network to fail the payment at destMin when the SDK reports %o', async (_, outcome, verdict) => {
    const results = await runMatrix(ports(outcome), SUBJECT, [MOVED_UNDER_FLOOR]);

    expect(results.map((result) => result.verdict)).toEqual([verdict]);
  });

  it('reports a payment the network failed at destMin with its transaction and says the guard took no part', async () => {
    const results = await runMatrix(ports(FAILED_AT_DEST_MIN), SUBJECT, [MOVED_UNDER_FLOOR]);

    expect(results).toMatchObject([
      { observed: 'failed by the network at destMin (BelowFloor), fee paid, the guard took no part', transaction: 'd'.repeat(64) },
    ]);
  });

  it('calls the case inconclusive when the floor read after the swap differs from the one before', async () => {
    const floor = vi
      .fn<GuardContract['floor']>()
      .mockResolvedValueOnce(GUARD_FLOOR_ANSWER)
      .mockResolvedValueOnce({ ...GUARD_FLOOR_ANSWER, floor: 915_784_631n });

    const results = await runMatrix(ports(FAILED_AT_DEST_MIN, { guard: buildGuardContract({ floor }) }), SUBJECT, [MOVED_UNDER_FLOOR]);

    expect(results.map((result) => result.verdict)).toEqual([Verdict.Inconclusive]);
  });

  it('prices the offer at the floor read for the quote, then moves it under that floor after the check and before the payment', async () => {
    const steps: string[] = [];
    const placeOffer = vi.fn<CasePorts['placeOffer']>(async (amountIn, amountOut) => {
      steps.push(`offer ${amountIn} for ${amountOut}`);
    });
    const floorSwap = vi.fn<CasePorts['floorSwap']>(async (_, beforePay) => {
      steps.push('check');
      await beforePay();
      steps.push('pay');

      return FAILED_AT_DEST_MIN;
    });

    await runMatrix(ports(FAILED_AT_DEST_MIN, { placeOffer, floorSwap }), SUBJECT, [MOVED_UNDER_FLOOR]);

    expect(steps).toEqual(['offer 10000000 for 915784630', 'check', 'offer 10000000 for 915784629', 'pay']);
  });
});
