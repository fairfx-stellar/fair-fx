import { Direction, QuoteStatus, ReferenceState } from '@fair-fx/core';
import { buildPairsResponse, buildRatesResponse } from '@fair-fx/api-schema/testing';
import {
  ageWords,
  bestOf,
  byVenue,
  clockTime,
  directionWords,
  formatAmount,
  formatPaid,
  formatReceived,
  fxAmount,
  pairOfSlug,
  PairState,
  pairStateOf,
  rangeWords,
  reopeningWords,
  shortfallWords,
  shortShortfall,
  Verdict,
  verdictOf,
  weekDayOf,
} from '@fair-fx/dashboard/display';

const STAMP = { run_time: '2026-12-21T04:21:17.163Z', stale: false, reference_state: ReferenceState.Fresh };
const VENUE = { venue: 'sdex', status: QuoteStatus.Ok, cause: null, rate: '0.93', shortfall_bps: 22 };

describe('the shortfall in words', () => {
  it.each([
    { bps: 188, words: '1.88% less than the FX rate', short: '1.88% less' },
    { bps: -24, words: '0.24% more than the FX rate', short: '0.24% more' },
    { bps: 50, words: '0.50% less than the FX rate', short: '0.50% less' },
    { bps: 0, words: 'the same as the FX rate', short: 'Same' },
  ])('says $bps bps as "$words"', ({ bps, words, short }) => {
    expect(shortfallWords(bps)).toBe(words);
    expect(shortShortfall(bps)).toBe(short);
  });
});

describe('the state of a pair', () => {
  it.each([
    { what: 'a recent run with a fresh rate', stamp: STAMP, state: PairState.Fresh },
    { what: 'a run while the market is closed', stamp: { ...STAMP, reference_state: ReferenceState.Closed }, state: PairState.Closed },
    { what: 'a run with no usable rate', stamp: { ...STAMP, reference_state: ReferenceState.Unknown }, state: PairState.Unknown },
    { what: 'a run older than 15 minutes', stamp: { ...STAMP, stale: true }, state: PairState.Unknown },
  ])('is $state for $what', ({ stamp, state }) => {
    expect(pairStateOf(stamp)).toBe(state);
  });
});

describe('the verdict on a quote', () => {
  it.each([
    { what: 'a shortfall at the limit', status: QuoteStatus.Ok, bps: 100, pair: PairState.Fresh, verdict: Verdict.Within },
    { what: 'a venue that pays more', status: QuoteStatus.Ok, bps: -35, pair: PairState.Closed, verdict: Verdict.Within },
    { what: 'a shortfall past the limit', status: QuoteStatus.Ok, bps: 101, pair: PairState.Fresh, verdict: Verdict.Over },
    { what: 'no route', status: QuoteStatus.NoRoute, bps: null, pair: PairState.Fresh, verdict: Verdict.NoRoute },
    { what: 'a failed quote', status: QuoteStatus.Error, bps: null, pair: PairState.Fresh, verdict: Verdict.Failed },
    { what: 'an unknown pair', status: QuoteStatus.Ok, bps: 500, pair: PairState.Unknown, verdict: Verdict.Unknown },
  ] as const)('is $verdict for $what', ({ status, bps, pair, verdict }) => {
    expect(verdictOf(status, bps, 100, pair)).toBe(verdict);
  });
});

describe('numbers and times', () => {
  it('groups an amount and cuts it to cents', () => {
    expect(formatAmount('9224.6295181')).toBe('9,224.63');
    expect(formatAmount('100000')).toBe('100,000');
  });

  it('says a time in UTC, and how long ago it was', () => {
    expect(clockTime(STAMP.run_time)).toBe('04:21 UTC');
    expect(ageWords(STAMP.run_time, new Date('2026-12-21T04:21:40Z'))).toBe('just now');
    expect(ageWords(STAMP.run_time, new Date('2026-12-21T04:25:20Z'))).toBe('4 minutes ago');
    expect(ageWords(STAMP.run_time, new Date('2026-12-21T07:30:00Z'))).toBe('3 hours ago');
  });

  it('writes an amount paid with both cents, so a column lines up', () => {
    expect(formatPaid('9352')).toBe('9,352.00');
    expect(formatPaid('93.519985')).toBe('93.52');
    expect(formatReceived('9331.2284')).toBe('9,331.22');
    expect(formatReceived('93.519985')).toBe('93.51');
  });

  it('says the days a range covers, with the month once when it is the same', () => {
    expect(rangeWords(Date.parse('2026-12-15T04:00:00Z'), Date.parse('2026-12-22T04:00:00Z'))).toBe('15 to 22 December');
    expect(rangeWords(Date.parse('2026-11-22T04:00:00Z'), Date.parse('2026-12-22T04:00:00Z'))).toBe('22 November to 22 December');
    expect(weekDayOf(Date.parse('2026-12-15T12:00:00Z'))).toBe('Tue 15');
  });

  it('says when the market opens again, from the hours the collector goes by', () => {
    expect(reopeningWords()).toBe('Sunday at 22:00 UTC');
  });
});

describe('the pair and its direction', () => {
  const [pair] = buildPairsResponse().pairs;

  it('names the direction by what is paid and what comes back', () => {
    assert(pair);
    expect(directionWords(pair, Direction.BaseToQuote)).toBe('USDC to EURC');
    expect(directionWords(pair, Direction.QuoteToBase)).toBe('EURC to USDC');
  });

  it('finds the pair an address names', () => {
    expect(pairOfSlug(buildPairsResponse().pairs, 'usdc-eurc')).toEqual(pair);
    expect(pairOfSlug(buildPairsResponse().pairs, 'usdc-xlm')).toBeUndefined();
  });
});

describe('the amount at the FX rate', () => {
  const [pair] = buildPairsResponse().pairs;
  const reference = { ...buildRatesResponse().reference, rate: '1.0693' } as NonNullable<ReturnType<typeof buildRatesResponse>['reference']>;

  it('divides or multiplies by the price of the euro, by the direction', () => {
    assert(pair);
    expect(formatPaid(fxAmount(pair, Direction.BaseToQuote, '10000', reference) ?? '')).toBe('9,351.91');
    expect(formatPaid(fxAmount(pair, Direction.QuoteToBase, '10000', reference) ?? '')).toBe('10,693.00');
  });

  it('is unknown when the run read no price', () => {
    assert(pair);
    expect(fxAmount(pair, Direction.BaseToQuote, '10000', null)).toBeNull();
  });
});

describe('the venues', () => {
  it('takes the one that pays the most, and leaves out no route', () => {
    const venues = [
      { ...VENUE, venue: 'soroswap', amount_out: '933.04' },
      { ...VENUE, venue: 'sdex', amount_out: '938.10' },
      { ...VENUE, venue: 'aquarius', status: QuoteStatus.NoRoute, amount_out: null, rate: null, shortfall_bps: null },
    ];

    expect(bestOf(venues)?.venue).toBe('sdex');
    expect(bestOf([])).toBeUndefined();
  });

  it('keeps one order, with a venue the drawing does not know last', () => {
    expect(['soroswap', 'newdex', 'sdex', 'aquarius'].toSorted(byVenue)).toEqual(['sdex', 'aquarius', 'soroswap', 'newdex']);
  });
});
