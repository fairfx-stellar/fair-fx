import { csvLine } from '@fair-fx/core';
import type { ExportRow } from './export.types.ts';

/** The columns of an export, in order. The header line names them as they are named here. */
export const EXPORT_COLUMNS = [
  'slot',
  'started_at',
  'ledger',
  'reference_state',
  'pair',
  'direction',
  'venue',
  'amount_in',
  'amount_out',
  'status',
  'cause',
  'reason',
  'shortfall_bps',
  'quoted_at',
  'reference_symbol',
  'reference_status',
  'reference_price',
  'reference_decimals',
  'reference_oracle_time',
  'reference_expires_at',
] as const satisfies readonly (keyof ExportRow)[];

/** The first line of an export as CSV: the name of each column. */
export const EXPORT_CSV_HEADER = csvLine(EXPORT_COLUMNS);

/** How many runs one page of an export reads: one day of runs, about 17,000 rows for one pair. */
export const EXPORT_PAGE_RUNS = 288;

/**
 * The next `$4` runs with a slot in `[$1, $2)` after `$3`, or from the start when `$3` is NULL, in
 * slot order.
 */
export const SELECT_RUN_PAGE_SQL = `
  SELECT id, slot
  FROM run
  WHERE slot >= $1 AND slot < $2 AND ($3::timestamptz IS NULL OR slot > $3)
  ORDER BY slot
  LIMIT $4`;

/**
 * The quotes of pair `$2` in runs `$1`, each with its run and the read of symbol `$4` from source
 * `$3` in that run, in slot, direction, venue and amount order.
 */
export const SELECT_EXPORT_ROWS_SQL = `
  SELECT
    run.slot, run.started_at, run.ledger, run.reference_state,
    quote.pair, quote.direction, quote.venue, quote.amount_in, quote.amount_out, quote.status,
    quote.cause, quote.reason, quote.shortfall_bps, quote.quoted_at,
    reference.symbol AS reference_symbol, reference.status AS reference_status,
    reference.price AS reference_price, reference.decimals AS reference_decimals,
    reference.oracle_time AS reference_oracle_time, reference.expires_at AS reference_expires_at
  FROM run
  JOIN quote_sample AS quote ON quote.run_id = run.id AND quote.pair = $2
  LEFT JOIN reference_sample AS reference
    ON reference.run_id = run.id AND reference.source = $3 AND reference.symbol = $4
  WHERE run.id = ANY($1::bigint[])
  ORDER BY run.slot, quote.direction, quote.venue, quote.amount_in`;
