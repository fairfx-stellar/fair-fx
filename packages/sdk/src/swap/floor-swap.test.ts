import { Direction, GuardRefusal, GuardRefusalError, NoRouteCause, QuoteErrorCause, QuoteStatus, UnderDestMinError, VenueId } from '@fair-fx/core';
import { buildGuardContract, buildPair, EURC, GUARD_FLOOR_ANSWER, USDC } from '@fair-fx/core/testing';
import { floorSwap, NoQuoteError } from '@fair-fx/sdk';
import { buildPathPayer, buildPathQuoter, buildSwapPorts } from '@fair-fx/sdk/testing';

const PAIRS = [buildPair()];
const OWNER = 'GCPKP6WSVOIK42UOM44EPPBRSJH2YHJIMDBVCRH3K6O3YTKGFHMBRPAR';
const USER = 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y';
const KEY = { owner: OWNER, assetIn: USDC.contract, assetOut: EURC.contract };
const SENT = { hash: 'd'.repeat(64), ledger: 1_234_570 };

describe('floorSwap', () => {
  const request = { owner: OWNER, user: USER, pair: 'USDC/EURC', direction: Direction.BaseToQuote, amount: '100', venue: VenueId.Sdex };

  it('has the guard check the SDEX quote, then pays its path with destMin at that floor', async () => {
    const check = vi.fn(() => Promise.resolve(GUARD_FLOOR_ANSWER));
    const pay = vi.fn(buildPathPayer().pay);
    const ports = buildSwapPorts({ guard: buildGuardContract({ check }), pathPayer: buildPathPayer(pay) });

    await floorSwap(ports, PAIRS, request);

    expect(check).toHaveBeenCalledWith(KEY, 1_000_000_000n, 918_500_000n);
    expect(pay).toHaveBeenCalledWith({
      user: USER,
      send: USDC,
      sendAmount: 1_000_000_000n,
      receive: EURC,
      destMin: 915_784_630n,
      path: ['native'],
    });
  });

  it('reports what arrived against the floor and the transaction', async () => {
    const report = await floorSwap(buildSwapPorts(), PAIRS, request);

    expect(report).toMatchObject({
      mode: 'B',
      outcome: {
        swap: {
          spent: '100.0000000',
          received: '91.8500000',
          floor: { refOut: '92.0386562', floor: '91.5784630', limitBps: 50, oracleTime: 1_796_715_000, marketClosed: false },
          shortfallBps: 21n,
          transaction: { hash: 'c'.repeat(64), ledger: 1_234_569 },
        },
      },
    });
  });

  it.each([
    {
      what: 'the owner set no policy',
      guard: buildGuardContract({ getPolicy: () => Promise.resolve(null) }),
      refusal: GuardRefusal.NoPolicy,
    },
    {
      what: 'the guard refuses the quote',
      guard: buildGuardContract({ check: () => Promise.reject(new GuardRefusalError(GuardRefusal.BelowFloor)) }),
      refusal: GuardRefusal.BelowFloor,
    },
  ])('refuses without paying when $what', async ({ guard, refusal }) => {
    const pay = vi.fn(buildPathPayer().pay);

    const report = await floorSwap(buildSwapPorts({ guard, pathPayer: buildPathPayer(pay) }), PAIRS, request);

    expect(report.outcome).toEqual({ refusal });
    expect(pay).not.toHaveBeenCalled();
  });

  it('refuses BelowFloor with the transaction when the network fails the payment at destMin', async () => {
    const pathPayer = buildPathPayer(() => Promise.reject(new UnderDestMinError('failed at destMin', SENT)));

    const report = await floorSwap(buildSwapPorts({ pathPayer }), PAIRS, request);

    expect(report.outcome).toEqual({ refusal: GuardRefusal.BelowFloor, sent: SENT });
  });

  it.each([
    {
      what: 'has no route',
      quote: { status: QuoteStatus.NoRoute, cause: NoRouteCause.NoPath } as const,
      says: 'sdex has no route for 100.0000000 USDC to EURC: no_path',
    },
    {
      what: 'gives no usable answer',
      quote: { status: QuoteStatus.Error, cause: QuoteErrorCause.Timeout, reason: 'no answer within 10000 ms' } as const,
      says: 'sdex gave no quote for 100.0000000 USDC to EURC: timeout, no answer within 10000 ms',
    },
  ])('throws a NoQuoteError naming the swap when SDEX $what', async ({ quote, says }) => {
    const pathQuoter = buildPathQuoter(() => Promise.resolve(quote));

    const swapping = floorSwap(buildSwapPorts({ pathQuoter }), PAIRS, request);

    await expect(swapping).rejects.toThrow(new NoQuoteError(says));
  });
});
