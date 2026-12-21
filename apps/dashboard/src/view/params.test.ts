import { Direction } from '@fair-fx/core';
import { HistoryRange } from '@fair-fx/dashboard/api';
import { directionParam, firstValue, limitParam, rangeParam, sizeParam } from '@fair-fx/dashboard/view';

const LADDER = ['100', '1000', '10000'];

describe('the choices kept in the address', () => {
  it('takes the first of a repeated parameter', () => {
    expect(firstValue(['a', 'b'])).toBe('a');
    expect(firstValue(undefined)).toBeUndefined();
  });

  it('reads the direction, base to quote unless it names the other', () => {
    expect(directionParam(Direction.QuoteToBase)).toBe(Direction.QuoteToBase);
    expect(directionParam('sideways')).toBe(Direction.BaseToQuote);
  });

  it('keeps a limit a reader can pick, and 1% for any other', () => {
    expect(limitParam('50')).toBe(50);
    expect(limitParam('75')).toBe(100);
    expect(limitParam(undefined)).toBe(100);
  });

  it('keeps a size on the ladder, and the fallback for any other', () => {
    expect(sizeParam('1000', LADDER, '10000')).toBe('1000');
    expect(sizeParam('999', LADDER, '10000')).toBe('10000');
  });

  it('reads the range, 7 days unless it names another', () => {
    expect(rangeParam('30d')).toBe(HistoryRange.Month);
    expect(rangeParam('1y')).toBe(HistoryRange.Week);
  });
});
