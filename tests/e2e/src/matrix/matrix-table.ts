import { TABLE_COLUMNS } from './matrix.constants.ts';
import type { CaseResult } from './matrix.types.ts';

/** `results` as a Markdown table, one row per case, in the order they ran. */
export function matrixTable(results: readonly CaseResult[]): string {
  const row = (cells: readonly string[]): string => `| ${cells.map((cell) => cell.replaceAll('|', '\\|').replaceAll('\n', ' ')).join(' | ')} |`;
  const rows = results.map((result) =>
    row([result.rules, result.name, result.expected, result.observed, result.verdict, result.transaction ?? '']),
  );

  return [row(TABLE_COLUMNS), row(TABLE_COLUMNS.map(() => '---')), ...rows].join('\n');
}
