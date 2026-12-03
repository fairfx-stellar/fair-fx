import { CSV_LINE_END, CSV_SPECIAL_CHARACTERS } from './export.constants.ts';

/** `value` as one CSV field: empty for `null`, ISO 8601 for a time, quoted when it holds a special character. */
export function csvField(value: string | number | Date | null): string {
  if (value === null) {
    return '';
  }

  const text = value instanceof Date ? value.toISOString() : String(value);

  return CSV_SPECIAL_CHARACTERS.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** `values` as one CSV line, with its line end. */
export function csvLine(values: readonly (string | number | Date | null)[]): string {
  return `${values.map(csvField).join(',')}${CSV_LINE_END}`;
}
