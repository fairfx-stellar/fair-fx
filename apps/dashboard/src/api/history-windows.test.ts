import { exportLinks, historyWindows } from '@fair-fx/dashboard/api';

const DAY_MS = 86_400_000;
const NOW = new Date('2026-12-21T04:23:41Z');

describe('historyWindows', () => {
  it('reads one day in one call that ends at the start of the current slot', () => {
    expect(historyWindows(NOW, DAY_MS)).toEqual([{ from: '2026-12-20T04:20:00.000Z', to: '2026-12-21T04:20:00.000Z' }]);
  });

  it('reads 30 days in five calls of at most 7 days, oldest first, with no gap and no overlap', () => {
    const windows = historyWindows(NOW, 30 * DAY_MS);

    expect(windows.map((window) => window.from)).toEqual([
      '2026-11-21T04:20:00.000Z',
      '2026-11-23T04:20:00.000Z',
      '2026-11-30T04:20:00.000Z',
      '2026-12-07T04:20:00.000Z',
      '2026-12-14T04:20:00.000Z',
    ]);
    expect(windows.slice(1).map((window) => window.from)).toEqual(windows.slice(0, -1).map((window) => window.to));
    expect(windows.at(-1)?.to).toBe('2026-12-21T04:20:00.000Z');
  });
});

describe('exportLinks', () => {
  it('asks the API for whole UTC days: yesterday, and the 7 days before today', () => {
    const [yesterday, week] = exportLinks('USDC/EURC', NOW);

    expect(yesterday).toEqual({
      label: 'Yesterday, 2026-12-20',
      href: 'https://api-453742152970.us-east4.run.app/v1/export.csv?pair=USDC%2FEURC&from=2026-12-20&to=2026-12-21',
    });
    expect(week?.href).toContain('from=2026-12-14&to=2026-12-21');
  });
});
