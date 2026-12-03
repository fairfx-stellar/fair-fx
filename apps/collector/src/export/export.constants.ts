import type { ExportRow } from '@fair-fx/db/reads';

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

/** RFC 4180 ends every line, the last one included, with CRLF. */
export const CSV_LINE_END = '\r\n';

/** A field holding one of these is quoted, and a quote inside it doubled (RFC 4180 §2). */
export const CSV_SPECIAL_CHARACTERS = /[",\r\n]/;

/** The command line options of an export: `--pair`, `--from` and `--to`, each with a value. */
export const EXPORT_OPTIONS = {
  pair: { type: 'string' },
  from: { type: 'string' },
  to: { type: 'string' },
} as const;
