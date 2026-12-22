import { ClosedHoursKind } from '@fair-fx/core';
import { blockedWords, firstForm, formOf, isPaused, LimitField, type LimitForm, MOST_VENUES, sameTerms, termsIn, termsOf, wrongsOf } from '@fair-fx/dashboard/limits';

const ROUTER = 'CCJUD55AG6W5HAI5LRVNKAE5WDP5XGZBUDS5WNTIVDU7O264UZZE7BRD';
const OTHER = 'CAL5LAMRQURJH42PZFLME5MOJFIKJLBMBDHJK2EFK52SKRBVHNH3USO7';
const DECIMALS = 7;

describe('the form of a limit', () => {
  const policy = {
    fiatIn: 'USD', fiatOut: 'EUR', decimalsIn: 7, decimalsOut: 7, maxShortfallBps: 33, maxOracleAge: 400n, maxAmountIn: 12_345_678_900_000n,
    closedHours: { kind: ClosedHoursKind.Limit, window: { start: 424_800, end: 597_600 }, maxShortfallBps: 325 }, venues: [OTHER, ROUTER],
  } as const;

  it('starts with one percent, and with room for the swap that asked for it', () => {
    expect(termsIn(firstForm(), DECIMALS, ROUTER)).toEqual({
      limitBps: 100, most: '25000', ageSeconds: 900, closedHours: { kind: ClosedHoursKind.Refuse, window: { start: 421_200, end: 597_600 } }, venues: [ROUTER],
    });
    expect(firstForm('1000').most).toBe('25,000');
    expect(firstForm('40000.5').most).toBe('40,000.5');
  });

  it('is filled in with a limit that is set, and asks for the same limit back', () => {
    const terms = termsOf(policy);
    const form = formOf(terms, ROUTER);

    expect(form).toMatchObject({ limit: '0.33', most: '1,234,567.89', minutes: '6.67', closed: ClosedHoursKind.Limit, closedLimit: '3.25', soroswap: true, otherVenues: [OTHER] });
    const asked = termsIn(form, DECIMALS, ROUTER);
    assert(asked);
    expect(sameTerms(asked, terms)).toBe(true);
    expect(sameTerms({ ...asked, ageSeconds: 401 }, terms)).toBe(false);
    expect(sameTerms({ ...asked, closedHours: { kind: ClosedHoursKind.None } }, terms)).toBe(false);
  });

  it('gives back every age in seconds', () => {
    const ages = Array.from({ length: 600 }, (_, at) => 360 + at);

    expect(ages.map((ageSeconds) => termsIn(formOf({ ...termsOf(policy), ageSeconds }, ROUTER), DECIMALS, ROUTER)?.ageSeconds)).toEqual(ages);
  });

  it('knows a direction that is paused', () => {
    expect(isPaused(termsOf({ ...policy, maxAmountIn: 0n }))).toBe(true);
    expect(isPaused(termsOf({ ...policy, maxAmountIn: 1n }))).toBe(false);
  });
});

describe('what the contract would refuse', () => {
  const wrongs = (over: Partial<LimitForm>) => wrongsOf({ ...firstForm(), ...over }, DECIMALS);

  it.each([
    { what: 'the first form', over: {} },
    { what: 'a limit of nothing', over: { limit: '0' } },
    { what: 'a limit of everything', over: { limit: '100' } },
    { what: 'nothing in one swap, which pauses the direction', over: { most: '0' } },
    { what: 'the smallest part of a token', over: { most: '0.0000001' } },
    { what: 'six minutes', over: { minutes: '6' } },
    { what: 'a closed limit under the normal one', over: { closed: ClosedHoursKind.Limit, closedLimit: '0.5' } },
    { what: 'a wrong closed limit that is not used', over: { closedLimit: 'x' } },
    { what: 'no venue', over: { soroswap: false } },
  ])('is nothing in $what', ({ over }) => {
    expect(wrongs(over)).toEqual({});
    expect(blockedWords(wrongs(over))).toBeNull();
  });

  it.each([
    { field: LimitField.Limit, over: { limit: '100.01' }, words: '100% at most', label: 'Correct how far below' },
    { field: LimitField.Limit, over: { limit: '' }, words: 'Write a percentage such as 1 or 0.25', label: 'Correct how far below' },
    { field: LimitField.Limit, over: { limit: '0.125' }, words: 'Write a percentage such as 1 or 0.25', label: 'Correct how far below' },
    { field: LimitField.Most, over: { most: '-1' }, words: 'Write an amount such as 25,000', label: 'Correct the most in one swap' },
    { field: LimitField.Most, over: { most: '1,5' }, words: 'Write an amount such as 25,000', label: 'Correct the most in one swap' },
    { field: LimitField.Most, over: { most: '1.00000001' }, words: '7 decimals at most', label: 'Correct the most in one swap' },
    { field: LimitField.Most, over: { most: '9'.repeat(32) }, words: 'The contract cannot hold an amount this large', label: 'Correct the most in one swap' },
    { field: LimitField.Minutes, over: { minutes: '5.99' }, words: '6 minutes or more: a new rate comes every 5', label: 'Correct the oldest FX rate' },
    { field: LimitField.Minutes, over: { minutes: 'ten' }, words: 'Write minutes such as 15', label: 'Correct the oldest FX rate' },
    { field: LimitField.ClosedLimit, over: { closed: ClosedHoursKind.Limit, closedLimit: '101' }, words: '100% at most', label: 'Correct the limit for closed hours' },
    { field: LimitField.Venues, over: { otherVenues: Array.from({ length: MOST_VENUES }, () => OTHER) }, words: 'The contract takes 8 venues at most', label: 'Too many venues allowed' },
  ])('is said of $over', ({ field, over, words, label }) => {
    expect(wrongs(over)).toEqual({ [field]: words });
    expect(blockedWords(wrongs(over))).toBe(label);
  });

  it('names the first wrong field on the button', () => {
    expect(blockedWords(wrongs({ minutes: '1', most: 'x' }))).toBe('Correct the most in one swap');
  });
});
