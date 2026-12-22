import { ClosedHoursKind, Direction } from '@fair-fx/core';
import { type ActivityEntry, ActivityResult } from '@fair-fx/dashboard/activity';
import { ageWordsOf, closedWords, feeWords, leaveHref, limitInForce, mostFee, mostWords, rungsLetThrough, setAsked, setHref, setOn, stepFor, transactionHash, windowWords } from '@fair-fx/dashboard/limits';

const WINDOW = { start: 421_200, end: 597_600 };

describe('a limit in words', () => {
  it('says each value as a person would', () => {
    expect(mostWords('25000', 'USDC')).toBe('25,000 USDC');
    expect(mostWords('0.0000001', 'USDC')).toBe('0.0000001 USDC');
    expect(ageWordsOf(900)).toBe('15 minutes');
    expect(ageWordsOf(400)).toBe('6.67 minutes');
    expect([feeWords('1.8712424'), feeWords('0.0008918'), feeWords('0.0000100')]).toEqual(['1.88 XLM at most', '0.0009 XLM at most', '0.00001 XLM at most']);
    expect(windowWords(WINDOW)).toBe('Friday 21:00 to Sunday 22:00 UTC');
  });

  it.each([
    { closedHours: { kind: ClosedHoursKind.None } as const, words: 'The same limit' },
    { closedHours: { kind: ClosedHoursKind.Refuse, window: WINDOW } as const, words: 'Every swap refused' },
    { closedHours: { kind: ClosedHoursKind.Limit, window: WINDOW, maxShortfallBps: 300 } as const, words: '3% at most' },
  ])('says "$words" of the closed hours', ({ closedHours, words }) => {
    expect(closedWords(closedHours)).toBe(words);
  });
});

describe('what a limit lets through', () => {
  const ladder = ['100', '250', '500', '1000'];
  const gaps = [-10, 20, 90, 300];

  it('counts the sizes inside the limit, up to the most in one swap', () => {
    expect(rungsLetThrough(gaps, ladder, 100, '25000')).toBe(3);
    expect(rungsLetThrough(gaps, ladder, 90, '250')).toBe(2);
    expect(rungsLetThrough(gaps, ladder, 300, '25000')).toBe(4);
    expect(rungsLetThrough(gaps, ladder, 100, '0')).toBe(0);
  });

  it('stops at the first size that fails or was not quoted, whatever comes after', () => {
    expect(rungsLetThrough([10, 200, 10, 10], ladder, 100, '25000')).toBe(1);
    expect(rungsLetThrough([10, null, 10, 10], ladder, 100, '25000')).toBe(1);
  });

  it('is nothing while closed hours refuse every swap, and has their own limit when they have one', () => {
    const refuse = { limitBps: 100, closedHours: { kind: ClosedHoursKind.Refuse, window: WINDOW } } as const;
    const wider = { limitBps: 100, closedHours: { kind: ClosedHoursKind.Limit, window: WINDOW, maxShortfallBps: 300 } } as const;

    expect([limitInForce(refuse, false), limitInForce(refuse, true)]).toEqual([100, null]);
    expect([limitInForce(wider, false), limitInForce(wider, true)]).toEqual([100, 300]);
    expect(rungsLetThrough(gaps, ladder, null, '25000')).toBe(0);
  });

  it('draws the scale as deep as the limit', () => {
    expect([50, 400, 401, 10_000].map(stepFor)).toEqual([100, 100, 250, 2500]);
  });
});

describe('the address of the page', () => {
  it('leads back to the swap that asked for the limit', () => {
    const asked = setAsked({ direction: 'quote_to_base', amount: '1000', from: 'swap' });

    expect(asked).toEqual({ direction: Direction.QuoteToBase, amount: '1000', forSwap: true });
    expect(leaveHref(asked)).toBe('/swap?direction=quote_to_base&amount=1000');
  });

  it('takes base to quote and no amount for what it cannot read', () => {
    expect(setAsked({ direction: 'up', amount: '1e9' })).toEqual({ direction: Direction.BaseToQuote, amount: null, forSwap: false });
    expect(leaveHref(setAsked({}))).toBe('/limits');
    expect(setHref(Direction.QuoteToBase)).toBe('/limits/set?direction=quote_to_base');
  });
});

describe('when a limit was set', () => {
  const change = (result: ActivityResult, limitBps?: number, over: Partial<ActivityEntry> = {}): ActivityEntry =>
    ({ kind: 'limit', id: 'x', at: '2026-12-22T03:12:00.000Z', input: 'USDC', output: 'EURC', result, limitBps, ...over }) as ActivityEntry;
  const tokens = { input: 'USDC', output: 'EURC' };

  it('is the time of the last change this browser made, passing over those that failed', () => {
    expect(setOn([change(ActivityResult.NotSigned, 50), change(ActivityResult.LimitSet, 100)], tokens, 100)).toBe('2026-12-22T03:12:00.000Z');
  });

  it('is not known for another limit, another direction, or after a removal here', () => {
    expect(setOn([change(ActivityResult.LimitSet, 100)], tokens, 200)).toBeNull();
    expect(setOn([change(ActivityResult.LimitSet, 100)], { input: 'EURC', output: 'USDC' }, 100)).toBeNull();
    expect(setOn([change(ActivityResult.LimitRemoved), change(ActivityResult.LimitSet, 100)], tokens, 100)).toBeNull();
  });
});

describe('a prepared transaction', () => {
  // Payment of 1 XLM made by the Stellar SDK, with the hash the SDK gives it.
  const xdr = 'AAAAAgAAAADqSmxj4pxSCr71UHsTLsX5lUd2rr6+e5JCHuppFEbSLAAAMDkAAAAAAAAAAgAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAEAAAAAAAAAAQAAAADqSmxj4pxSCr71UHsTLsX5lUd2rr6+e5JCHuppFEbSLAAAAAAAAAAAAJiWgAAAAAAAAAAA';

  it('has the hash the network will know it by, and its fee', async () => {
    expect(await transactionHash(xdr, 'Test SDF Network ; September 2015')).toBe('c6b9fd19e5af894ff29d82e61cdeb0053d42494d36a34f24f15a65f259b3cc12');
    expect(mostFee(xdr)).toBe('0.0012345');
  });
});
