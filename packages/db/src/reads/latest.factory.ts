import type { LatestQuoteRow, LatestQuotes, LatestRunRow, RunHealth } from './latest.types.ts';

/** The run of 2026-11-26 08:55 UTC with a fresh reference, `overrides` on top. */
export function buildLatestRunRow(overrides: Partial<LatestRunRow> = {}): LatestRunRow {
  return {
    id: '1',
    slot: new Date('2026-11-26T08:55:00.000Z'),
    started_at: new Date('2026-11-26T08:56:00.000Z'),
    finished_at: new Date('2026-11-26T08:56:12.000Z'),
    ledger: '65680158',
    reference_state: 'fresh',
    ...overrides,
  };
}

/** SDEX paying 91.8509809 for 100 units of a 7 decimal token, 60 bps better than the reference. */
export function buildLatestQuoteRow(overrides: Partial<LatestQuoteRow> = {}): LatestQuoteRow {
  return {
    venue: 'sdex',
    amount_in: '1000000000',
    amount_out: '918509809',
    status: 'ok',
    cause: null,
    shortfall_bps: -60,
    quoted_at: new Date('2026-11-26T08:56:01.250Z'),
    ...overrides,
  };
}

/** That run with EUR at 1.0953 USD and one priced SDEX quote. */
export function buildLatestQuotes(overrides: Partial<LatestQuotes> = {}): LatestQuotes {
  return {
    run: buildLatestRunRow(),
    reference: {
      status: 'ok',
      price: '109531321156430',
      decimals: 14,
      oracle_time: new Date('2026-11-26T08:55:00.000Z'),
      expires_at: new Date('2027-01-27T03:40:16.000Z'),
    },
    quotes: [buildLatestQuoteRow()],
    ...overrides,
  };
}

/** That run with every quote of SDEX answered. */
export function buildRunHealth(overrides: Partial<RunHealth> = {}): RunHealth {
  return {
    run: buildLatestRunRow(),
    venues: [{ venue: 'sdex', status: 'ok', quotes: 20 }],
    ...overrides,
  };
}
