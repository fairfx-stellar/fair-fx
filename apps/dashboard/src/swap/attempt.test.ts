import { Direction, GuardRefusal, swapAssets, VenueId } from '@fair-fx/core';
import { TESTNET_PAIRS } from '@fair-fx/dashboard/chain';
import {
  cancelAttempt, clearAttempt, doneWords, EndKind, endAfterSigning, endBeforeSigning, endWords, entryOf, isStopped, movedWords,
  startAttempt, type SwapEnd, type SwapPlan, type SwapTools, UnsignedCause, unsignedWords,
} from '@fair-fx/dashboard/swap';
import { buildSwapPorts } from '@fair-fx/sdk/testing';

const hash = 'c'.repeat(64);

/** 1,000 USDC on Soroswap, as it was reviewed. */
export const plan: SwapPlan = {
  account: 'GCRAVFXJ3REDZQ2SIS2NEWUODARQ3VYUNVBMR34JA5UGZH3EYVIOQ73Y', walletName: 'Varial', direction: Direction.BaseToQuote,
  ...swapAssets(TESTNET_PAIRS[0]!, Direction.BaseToQuote),
  amount: '1000', venue: VenueId.Soroswap, pays: '930.0000000', fair: '935.2000000', floor: '925.8478000', limitBps: 100, balance: '12400',
};

describe('one swap at a time', () => {
  it('does not start a second swap while one is under way', async () => {
    const asked = vi.fn(() => buildSwapPorts());
    const tools: SwapTools = {
      signer: () => new Promise(() => undefined), portsFor: asked, isSame: async () => true, keep: () => undefined, lookUp: async () => null, rest: async () => false, now: () => new Date(),
    };

    startAttempt(plan, tools);
    startAttempt(plan, tools);
    clearAttempt();
    startAttempt(plan, tools);
    await Promise.resolve();

    expect(asked).toHaveBeenCalledTimes(1);
    cancelAttempt();
  });
});

describe('the end of a swap', () => {
  it.each<[string, unknown, SwapEnd | null]>([
    ['applied and failed', { name: 'TransactionError', message: `transaction ${hash} failed: pathPaymentStrictSendTooFewOffers`, sent: { hash } }, { kind: EndKind.Undone, hash, code: 'pathPaymentStrictSendTooFewOffers' }],
    ['not accepted', { name: 'TransactionError', message: `the network did not accept transaction ${hash}: ERROR` }, { kind: EndKind.NotTaken }],
    ['not seen in time', { name: 'TransactionError', message: `transaction ${hash} was not seen` }, null],
    ['a broken connection', new TypeError('Failed to fetch'), null],
  ])('after the signature: %s', (_, error, end) => {
    expect(endAfterSigning(error)).toEqual(end);
  });

  it('before the signature nothing was sent, whatever failed', () => {
    expect(endBeforeSigning(new Error('simulation failed'))).toEqual({ kind: EndKind.NotSent, detail: 'simulation failed' });
  });

  it.each<[SwapEnd, string]>([
    [{ kind: EndKind.Refused, refusal: GuardRefusal.BelowFloor, hash }, 'the guard undid the swap. Only the network fee was paid.'],
    [{ kind: EndKind.Refused, refusal: GuardRefusal.BelowFloor, hash: null }, 'so you were not asked to sign.'],
    [{ kind: EndKind.Refused, refusal: GuardRefusal.NoPolicy, hash: null }, 'no limit for this swap any more'],
    [{ kind: EndKind.Undone, hash, code: 'pathPaymentStrictSendTooFewOffers' }, 'too few offers left'],
    [{ kind: EndKind.Undone, hash, code: 'somethingNew' }, 'all of it was undone'],
    [{ kind: EndKind.NotTaken }, 'It cannot go through any more.'],
    [{ kind: EndKind.NoQuote }, 'Soroswap had no price'],
    [{ kind: EndKind.NotSent, detail: '' }, 'nothing can come of it'],
  ])('tells first that the money is still there: %j', (end, words) => {
    const { text } = isStopped(end) ? endWords(end, plan) : { text: '' };

    expect(text.startsWith('Your 1,000 USDC never left your wallet.')).toBe(true);
    expect(text).toContain(words);
  });

  it.each(Object.values(GuardRefusal))('has words for the refusal %s', (refusal) => {
    expect(endWords({ kind: EndKind.Refused, refusal, hash: null }, plan).text.length).toBeGreaterThan(50);
  });

  it.each(Object.values(UnsignedCause))('says that nothing was sent when it is %s', (cause) => {
    expect(unsignedWords(cause, plan)).toMatch(/nothing was sent|Nothing was sent/);
  });

  it('says what came back against the FX rate and the quote', () => {
    const end = { kind: EndKind.Swapped, hash, received: '936.41', fair: plan.fair, floor: plan.floor, shortfallBps: -13 } as const;

    expect(doneWords(end, plan)).toBe('reached your wallet for 1,000 USDC. That is 1.21 EURC more than the FX rate.');
    expect(movedWords(end, plan)).toBe('Between the quote and the ledger it moved 6.41 EURC your way.');
    expect(doneWords({ ...end, received: null }, plan)).toContain('could not be read');
  });
});

describe('the entry in Activity', () => {
  const attempt = { id: 'one', at: '2026-12-22T09:00:00.000Z', plan };

  it.each<[SwapEnd, object]>([
    [{ kind: EndKind.Swapped, hash, received: '930', fair: '935', floor: '925', shortfallBps: 53 }, { result: 'swapped', hash, received: '930', shortfallBps: 53 }],
    [{ kind: EndKind.Refused, refusal: GuardRefusal.MarketClosed, hash: null }, { result: 'market_closed', refusal: 'MarketClosed' }],
    [{ kind: EndKind.Refused, refusal: GuardRefusal.OracleStale, hash: null }, { result: 'refused', refusal: 'OracleStale' }],
    [{ kind: EndKind.Unsigned, cause: UnsignedCause.TimedOut }, { result: 'not_signed' }],
    [{ kind: EndKind.NotSent, detail: '' }, { result: 'failed' }],
    [{ kind: EndKind.Unknown, hash }, { result: 'sent', hash }],
  ])('of %j', (end, result) => {
    expect(entryOf(attempt, end)).toEqual({ kind: 'swap', id: 'one', at: attempt.at, input: 'USDC', output: 'EURC', venue: 'soroswap', paid: '1000', ...result });
  });

  it('is not made while the person is shown the swap again', () => {
    expect(entryOf(attempt, { kind: EndKind.Unsigned, cause: UnsignedCause.FloorMoved })).toBeNull();
  });
});
