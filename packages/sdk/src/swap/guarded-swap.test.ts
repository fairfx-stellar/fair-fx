import { Direction, GuardRefusal, VenueId } from '@fair-fx/core';
import { buildGuardContract, buildPair } from '@fair-fx/core/testing';
import { guardedSwap, RequestError } from '@fair-fx/sdk';
import { buildSwapPorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR';
const USER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const USDC = 'CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75';
const EURC = 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV';

describe('guardedSwap', () => {
  const request = {
    owner: OWNER,
    user: USER,
    pair: 'USDC/EURC',
    direction: Direction.BaseToQuote,
    amount: '100',
    venue: VenueId.Soroswap,
  };

  it('swaps the amount for the user under the owner policy and reports what arrived against the floor', async () => {
    const swap = vi.fn(() =>
      Promise.resolve({
        transaction: { hash: 'a'.repeat(64), ledger: 1_234_567 },
        returned: {
          spent: 1_000_000_000n,
          received: 916_784_138n,
          ref_out: 920_387_000n,
          floor: 915_785_065n,
          oracle_time: 1_796_716_800n,
          market_closed: false,
        },
      }),
    );

    const report = await guardedSwap(buildSwapPorts({}, { swap }), PAIRS, request);

    expect(swap).toHaveBeenCalledWith({
      key: { owner: OWNER, assetIn: USDC, assetOut: EURC },
      user: USER,
      amountIn: 1_000_000_000n,
    });
    expect(report.outcome).toEqual({
      swap: {
        spent: '100.0000000',
        received: '91.6784138',
        floor: { refOut: '92.0387000', floor: '91.5785065', limitBps: 50, oracleTime: 1_796_716_800, marketClosed: false },
        shortfallBps: 40n,
        transaction: { hash: 'a'.repeat(64), ledger: 1_234_567 },
      },
    });
  });

  it('refuses a direction with no policy without building a swap', async () => {
    const swap = vi.fn();
    const ports = buildSwapPorts({ guard: buildGuardContract({ getPolicy: () => Promise.resolve(null) }) }, { swap });

    const report = await guardedSwap(ports, PAIRS, request);

    expect(report.outcome).toEqual({ refusal: GuardRefusal.NoPolicy });
    expect(swap).not.toHaveBeenCalled();
  });

  it('throws a RequestError for a user that is not an account ID', async () => {
    const swapping = guardedSwap(buildSwapPorts(), PAIRS, { ...request, user: USDC });

    await expect(swapping).rejects.toThrow(new RequestError(`user ${USDC} is not an account ID (G...)`));
  });
});
