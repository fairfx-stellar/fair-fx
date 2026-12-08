import { Direction, GuardRefusal, GuardRefusalError } from '@fair-fx/core';
import { buildGuardContract, buildPair, GUARD_FLOOR_ANSWER } from '@fair-fx/core/testing';
import { guardCheck, guardFloor, RequestError, showPolicy } from '@fair-fx/sdk';
import { buildGuardPorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const USDC = 'CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75';
const EURC = 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV';
const BELOW_FLOOR = new GuardRefusalError(GuardRefusal.BelowFloor);
const NO_POLICY = new GuardRefusalError(GuardRefusal.NoPolicy);

describe('showPolicy', () => {
  it('asks for the policy of the direction requested, input token first', async () => {
    const getPolicy = vi.fn(() => Promise.resolve(null));

    const report = await showPolicy(buildGuardPorts({ guard: buildGuardContract({ getPolicy }) }), PAIRS, {
      owner: OWNER,
      pair: 'USDC/EURC',
      direction: Direction.QuoteToBase,
    });

    expect(getPolicy).toHaveBeenCalledWith({ owner: OWNER, assetIn: EURC, assetOut: USDC });
    expect(report).toMatchObject({ input: { code: 'EURC' }, output: { code: 'USDC' }, policy: null });
  });

  it('refuses an owner that is not an account ID', async () => {
    const asking = showPolicy(buildGuardPorts(), PAIRS, { owner: USDC, pair: 'USDC/EURC', direction: Direction.BaseToQuote });

    await expect(asking).rejects.toThrow(new RequestError(`owner ${USDC} is not an account ID (G...)`));
  });
});

describe('guardFloor', () => {
  const request = { owner: OWNER, pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '100' };

  it('gives the floor in whole units of the output token, with the limit in force', async () => {
    const report = await guardFloor(buildGuardPorts(), PAIRS, request);

    expect(report).toMatchObject({
      amountIn: '100.0000000',
      outcome: {
        floor: { refOut: '92.0386562', floor: '91.5784630', limitBps: 50, oracleTime: 1_796_715_000, marketClosed: false },
      },
    });
  });

  it('puts the closed hours limit in force while the market is closed', async () => {
    const floor = () => Promise.resolve({ ...GUARD_FLOOR_ANSWER, floor: 892_774_966n, market_closed: true });

    const report = await guardFloor(buildGuardPorts({ guard: buildGuardContract({ floor }) }), PAIRS, request);

    expect(report.outcome).toMatchObject({ floor: { floor: '89.2774966', limitBps: 300, marketClosed: true } });
  });

  it('refuses with NoPolicy, without asking for the floor, when the owner set none', async () => {
    const floor = vi.fn();
    const guard = buildGuardContract({ getPolicy: () => Promise.resolve(null), floor });

    const report = await guardFloor(buildGuardPorts({ guard }), PAIRS, request);

    expect(report.outcome).toEqual({ refusal: GuardRefusal.NoPolicy });
    expect(floor).not.toHaveBeenCalled();
  });
});

describe('guardCheck', () => {
  const request = { owner: OWNER, pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '100' };

  it('accepts an output above the floor, with its shortfall', async () => {
    const report = await guardCheck(buildGuardPorts(), PAIRS, { ...request, amountOut: '91.8' });

    expect(report).toMatchObject({ amountOut: '91.8000000', refusal: null, shortfallBps: 26n, floor: { limitBps: 50 } });
  });

  it('refuses below the floor and says by how much', async () => {
    const check = () => Promise.reject(BELOW_FLOOR);

    const report = await guardCheck(buildGuardPorts({ guard: buildGuardContract({ check }) }), PAIRS, {
      ...request,
      amountOut: '90',
    });

    expect(report).toMatchObject({
      refusal: GuardRefusal.BelowFloor,
      shortfallBps: 222n,
      floor: { floor: '91.5784630', limitBps: 50 },
    });
  });

  it('refuses with no floor or shortfall when the owner set no policy', async () => {
    const guard = buildGuardContract({ getPolicy: () => Promise.resolve(null), check: () => Promise.reject(NO_POLICY) });

    const report = await guardCheck(buildGuardPorts({ guard }), PAIRS, { ...request, amountOut: '90' });

    expect(report).toMatchObject({ refusal: GuardRefusal.NoPolicy, floor: null, shortfallBps: null });
  });
});
