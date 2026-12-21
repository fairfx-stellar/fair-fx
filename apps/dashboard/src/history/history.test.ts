import { QuoteStatus, ReferenceState } from '@fair-fx/core';
import { HistoryRange } from '@fair-fx/dashboard/api';
import {
  bucketValues,
  historyChart,
  linePath,
  medianOf,
  nearestIndex,
  scaleOf,
  summarize,
  timeTicks,
  valueDomain,
  valueTicks,
} from '@fair-fx/dashboard/history';
import { buildHistoryPoint as point, HISTORY_FROM_MS as FROM } from '@fair-fx/dashboard/testing';

const HOUR_MS = 3_600_000;


describe('the buckets of a line', () => {
  it('takes the mean of each bucket as basis points more than the FX rate', () => {
    expect(bucketValues([point(5, 20), point(30, 40), point(70, -10)], FROM, HOUR_MS, 2)).toEqual([-30, 10]);
  });

  it('leaves a gap where no run could be judged, and skips runs outside the range', () => {
    const unknown = { ...point(10, 25), reference_state: ReferenceState.Unknown };
    const points = [point(5, null, QuoteStatus.NoRoute), unknown, point(-5, 10), point(200, 10)];

    expect(bucketValues(points, FROM, HOUR_MS, 2)).toEqual([null, null]);
  });

  it('has a point per bucket of the range for every venue', () => {
    const chart = historyChart(HistoryRange.Week, FROM, FROM + 7 * 24 * HOUR_MS, [{ venue: 'sdex', points: [] }]);

    expect(chart.times).toHaveLength(168);
    expect(chart.lines[0]?.values).toHaveLength(168);
  });

  it('starts the buckets on a whole hour', () => {
    const chart = historyChart(HistoryRange.Week, FROM + 45 * 60_000, FROM + 3 * HOUR_MS, []);

    expect(chart.times).toEqual(['2026-12-20T00:00:00.000Z', '2026-12-20T01:00:00.000Z', '2026-12-20T02:00:00.000Z']);
  });
});

describe('the summary of a venue', () => {
  it('counts the runs within the limit, those with no quote, the median and the worst', () => {
    const points = [point(0, 20), point(5, 150), point(10, null, QuoteStatus.Error), point(15, -5)];

    expect(summarize('sdex', points, 100)).toEqual({
      venue: 'sdex',
      runs: 4,
      within: 2,
      judged: 3,
      unquoted: 1,
      median: 20,
      worst: 150,
    });
  });

  it('has no median of nothing', () => {
    expect(medianOf([])).toBeNull();
    expect(medianOf([1, 2, 3, 4])).toBe(2);
  });
});

describe('the ticks', () => {
  it('rounds the value axis and covers both ends', () => {
    expect(valueTicks(-120, 30, 5)).toEqual([-150, -100, -50, 0, 50]);
    expect(valueTicks(-0.4, 0.3, 4)).toEqual([-0.4, -0.2, 0, 0.2, 0.4]);
  });

  it('puts the time ticks on whole steps in UTC', () => {
    expect(timeTicks(FROM - 1, FROM + 9 * HOUR_MS, 4 * HOUR_MS)).toEqual([FROM, FROM + 4 * HOUR_MS, FROM + 8 * HOUR_MS]);
  });
});

describe('the geometry of the chart', () => {
  it('maps a domain onto pixels, upside down for the value axis', () => {
    const y = scaleOf([-100, 0], [200, 0]);

    expect(y(-100)).toBe(200);
    expect(y(-50)).toBe(100);
  });

  it('covers zero and the limit, however good every venue was', () => {
    expect(valueDomain([{ venue: 'sdex', values: [20, null, 35] }], 100)).toEqual([-100, 35]);
  });

  it('lifts the pen at a gap', () => {
    expect(linePath([1, 2, null, 4], (at) => at * 10, (value) => value)).toBe('M0.0,1.0L10.0,2.0M30.0,4.0');
  });

  it('finds the nearest point to the pointer, inside the line', () => {
    expect(nearestIndex(54, 11, 0, 100)).toBe(5);
    expect(nearestIndex(-20, 11, 0, 100)).toBe(0);
    expect(nearestIndex(500, 11, 0, 100)).toBe(10);
  });
});
