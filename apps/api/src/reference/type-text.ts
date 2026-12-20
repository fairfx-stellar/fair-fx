import { asSchema } from './json-schema.ts';
import { NULL_TYPE } from './reference.constants.ts';
import type { JsonSchema } from './reference.types.ts';
import { isNullable, valueSchema } from './value-schema.ts';

/** What `schema` takes when it is not `null`, in words: its values, its alternatives, or its type and format. */
export function valueTypeText(schema: JsonSchema): string {
  if (schema.enum !== undefined) {
    return schema.enum.map((value) => JSON.stringify(value)).join(' | ');
  }

  if (schema.anyOf !== undefined) {
    return schema.anyOf.map(valueTypeText).join(' or ');
  }

  const type = [schema.type].flat().find((name) => name !== NULL_TYPE) ?? 'any';
  if (type === 'array') {
    return `array of ${typeText(asSchema([schema.items].flat()[0]))}`;
  }

  return schema.format === undefined ? type : `${type} (${schema.format})`;
}

/** What `schema` takes, in words, like `string (date-time) or null`. */
export function typeText(schema: JsonSchema): string {
  const text = valueTypeText(valueSchema(schema));

  return isNullable(schema) ? `${text} or null` : text;
}
