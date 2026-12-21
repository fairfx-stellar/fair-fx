import { Direction, QuoteStatus, ReferenceState } from '@fair-fx/core';
import { buildPairsResponse, buildRatesResponse } from '@fair-fx/api-schema/testing';
import {
  ageWords,
  bestAndWorst,
  clockTime,
  directionWords,
  formatAmount,
  pairOfSlug,
  PairState,
  pairStateOf,
  safeSizeFact,
  safeSizeWords,
  shortfallBpsWords,
  shortfallWords,
  shortShortfall,
  toneOf,
  Verdict,
  verdictOf,
  verdictWords,
} from '@fair-fx/dashboard/display';

const STAMP = { run_time: '2026-12-21T04:21:17.163Z', stale: false, reference_state: ReferenceState.Fresh };
const VENUE = { venue: 'sdex', status: QuoteStatus.Ok, cause: null, rate: '0.93', shortfall_bps: 22 };

describe('the shortfall in words', () => {
  it.each([
    { bps: 188, words: '1.88% less than the FX rate', short: '1.88% less', exact: '188 bps less' },
    { bps: -24, words: '0.24% more than the FX rate', short: '0.24% more', exact: '24 bps more' },
    { bps: 50, words: '0.50% less than the FX rate', short: '0.50% less', exact: '50 bps less' },
    { bps: 0, words: 'the same as the FX rate', short: 'Same', exact: '0 bps less' },
  ])('says $bps bps as "$words"', ({ bps, words, short, exact }) => {
    expect(shortfallWords(bps)).toBe(words);
    expect(shortShortfall(bps)).toBe(short);
    expect(shortfallBpsWords(bps)).toBe(exact);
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
    { what: 'a shortfall at the limit', status: QuoteStatus.Ok, bps: 100, pair: PairState.Fresh, verdict: Verdict.Within, tone: 'good', words: 'Within 1%' },
    { what: 'a venue that pays more', status: QuoteStatus.Ok, bps: -35, pair: PairState.Closed, verdict: Verdict.Within, tone: 'good', words: 'Within 1%' },
    { what: 'a shortfall past the limit', status: QuoteStatus.Ok, bps: 101, pair: PairState.Fresh, verdict: Verdict.Over, tone: 'bad', words: 'Over 1%' },
    { what: 'no route', status: QuoteStatus.NoRoute, bps: null, pair: PairState.Fresh, verdict: Verdict.NoRoute, tone: 'quiet', words: 'No route' },
    { what: 'a failed quote', status: QuoteStatus.Error, bps: null, pair: PairState.Fresh, verdict: Verdict.Failed, tone: 'warning', words: 'Failed' },
    { what: 'an unknown pair', status: QuoteStatus.Ok, bps: 500, pair: PairState.Unknown, verdict: Verdict.Unknown, tone: 'quiet', words: 'Not judged' },
  ] as const)('is $verdict for $what', ({ status, bps, pair, verdict, tone, words }) => {
    const judged = verdictOf(status, bps, 100, pair);

    expect(judged).toBe(verdict);
    expect(toneOf(judged)).toBe(tone);
    expect(verdictWords(judged, 100)).toBe(words);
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
    expect(ageWords(STAMP.run_time, new Date('2026-12-21T04:25:20Z'))).toBe('4 min ago');
    expect(ageWords(STAMP.run_time, new Date('2026-12-21T07:30:00Z'))).toBe('3 h ago');
  });

  it('says the safe size with its time and limit, and a venue whose smallest rung failed', () => {
    expect(safeSizeWords('10000', '100', 'USDC', 100)).toBe('Up to 10,000 USDC stayed within 1%');
    expect(safeSizeWords('0', '100', 'USDC', 50)).toBe('Not even 100 USDC stayed within 0.5%');
    expect(safeSizeFact('100000')).toBe('100,000');
    expect(safeSizeFact('0')).toBe('None');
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

describe('the best and worst venue', () => {
  it('ranks the venues that quoted by what they pay, and leaves out no route', () => {
    const venues = [
      { ...VENUE, venue: 'soroswap', amount_out: '933.04' },
      { ...VENUE, venue: 'sdex', amount_out: '938.10' },
      { ...VENUE, venue: 'aquarius', status: QuoteStatus.NoRoute, amount_out: null, rate: null, shortfall_bps: null },
    ];

    const ranked = bestAndWorst(venues);

    expect(ranked?.best.venue).toBe('sdex');
    expect(ranked?.worst.venue).toBe('soroswap');
  });

  it('has none when no venue quoted the size', () => {
    expect(bestAndWorst(buildRatesResponse({ venues: [] }).venues)).toBeUndefined();
  });
});
