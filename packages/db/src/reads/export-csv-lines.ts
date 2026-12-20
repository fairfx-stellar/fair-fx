import { csvLine } from '@fair-fx/core';
import { EXPORT_COLUMNS } from './export.constants.ts';
import type { ExportRow } from './export.types.ts';

/** `rows` as CSV (RFC 4180): one line per row, its fields in the order of the header, each line with its end. */
export function exportCsvLines(rows: readonly ExportRow[]): string {
  return rows.map((row) => csvLine(EXPORT_COLUMNS.map((column) => row[column]))).join('');
}
