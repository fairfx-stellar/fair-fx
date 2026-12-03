import type { ExportRow } from './export.types.ts';

/** A priced sdex quote of USDC/EURC with its EUR reference, `overrides` on top. */
export function buildExportRow(overrides: Partial<ExportRow> = {}): ExportRow {
  return {
    slot: new Date('2026-11-26T08:55:00.000Z'),
    started_at: new Date('2026-11-26T08:56:00.000Z'),
    ledger: '65680158',
    reference_state: 'fresh',
    pair: 'USDC/EURC',
    direction: 'base_to_quote',
    venue: 'sdex',
    amount_in: '1000000000',
    amount_out: '918509809',
    status: 'ok',
    cause: null,
    reason: null,
    shortfall_bps: -60,
    quoted_at: new Date('2026-11-26T08:56:01.250Z'),
    reference_symbol: 'EUR',
    reference_status: 'ok',
    reference_price: '109531321156430',
    reference_decimals: 14,
    reference_oracle_time: new Date('2026-11-26T08:55:00.000Z'),
    reference_expires_at: new Date('2027-01-27T03:40:16.000Z'),
    ...overrides,
  };
}
