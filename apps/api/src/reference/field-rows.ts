import { asSchema } from './json-schema.ts';
import type { FieldRow, JsonSchema } from './reference.types.ts';
import { typeText } from './type-text.ts';
import { valueSchema } from './value-schema.ts';

/**
 * Every field of `schema`, the fields of an object or of the items of an array under their own, each
 * named by its path from `prefix`: `venues`, then `venues[].venue`.
 */
export function fieldRows(schema: JsonSchema, prefix = ''): FieldRow[] {
  const value = valueSchema(schema);
  if (value.type === 'array') {
    return fieldRows(asSchema([value.items].flat()[0]), `${prefix}[]`);
  }

  return Object.entries(value.properties ?? {}).flatMap(([name, property]) => {
    const field = asSchema(property);
    const path = prefix === '' ? name : `${prefix}.${name}`;

    return [{ name: path, type: typeText(field), description: field.description ?? '' }, ...fieldRows(field, path)];
  });
}
