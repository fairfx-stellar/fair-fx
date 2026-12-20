import type { HistoryRow } from './history.types.ts';

/** A priced quote in the run of 2026-11-26 08:55 UTC, 60 bps better than the reference, `overrides` on top. */
export function buildHistoryRow(overrides: Partial<HistoryRow> = {}): HistoryRow {
  return {
    slot: new Date('2026-11-26T08:55:00.000Z'),
    started_at: new Date('2026-11-26T08:56:00.000Z'),
    reference_state: 'fresh',
    status: 'ok',
    cause: null,
    amount_out: '918509809',
    shortfall_bps: -60,
    ...overrides,
  };
}
