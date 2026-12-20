import { fieldRows } from './field-rows.ts';
import { escapeHtml, inlineHtml, tableHtml } from './html.ts';
import type { JsonSchema } from './reference.types.ts';

/** The table of every field of `schema`. `null` when it has none, as the schema of a CSV answer. */
export function fieldsTable(schema: JsonSchema): string | null {
  const rows = fieldRows(schema).map((field) => [
    `<code>${escapeHtml(field.name)}</code>`,
    escapeHtml(field.type),
    inlineHtml(field.description),
  ]);

  return rows.length === 0 ? null : tableHtml(['Field', 'Type', 'Meaning'], rows);
}
