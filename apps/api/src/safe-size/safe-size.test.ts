import { safeSize } from '@fair-fx/api';
import { buildLadderQuotes, THREE_RUNGS } from '@fair-fx/api/testing';
import { buildLatestQuoteRow } from '@fair-fx/db/testing';

const LIMIT_BPS = 100;

describe('safeSize', () => {
  it.each([
    { what: 'every rung is inside the limit', shortfalls: [-60, 40, 100], safe: 500n },
    { what: 'the largest rung is over the limit', shortfalls: [10, 40, 101], safe: 250n },
    { what: 'a rung fails under one that passes', shortfalls: [10, 180, 20], safe: 100n },
    { what: 'the smallest rung is over the limit', shortfalls: [101, 20, 20], safe: 0n },
    { what: 'the smallest rung has no shortfall, the run having no reference', shortfalls: [null, 20, 20], safe: 0n },
  ])('is $safe when $what', ({ shortfalls, safe }) => {
    expect(safeSize(THREE_RUNGS, buildLadderQuotes(shortfalls), LIMIT_BPS)).toBe(safe);
  });

  it('stops at a rung the venue has no quote for, whatever the larger rungs say', () => {
    const quotes = buildLadderQuotes([10, 10, 10]).toSpliced(1, 1);

    expect(safeSize(THREE_RUNGS, quotes, LIMIT_BPS)).toBe(100n);
  });

  it.each(['no_route', 'error'])('stops at a rung whose quote is %s', (status) => {
    const unpriced = buildLatestQuoteRow({ amount_in: '2500000000', status, cause: 'no_path', amount_out: null, shortfall_bps: null });
    const quotes = buildLadderQuotes([10, 10, 10]).with(1, unpriced);

    expect(safeSize(THREE_RUNGS, quotes, LIMIT_BPS)).toBe(100n);
  });

  it('is zero for a venue with no quote at all', () => {
    expect(safeSize(THREE_RUNGS, [], LIMIT_BPS)).toBe(0n);
  });
});
