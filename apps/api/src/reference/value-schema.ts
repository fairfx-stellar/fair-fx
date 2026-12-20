import { NULL_TYPE } from './reference.constants.ts';
import type { JsonSchema } from './reference.types.ts';

/** True when `schema` also takes `null`, which JSON Schema writes as a type or as an alternative. */
export function isNullable(schema: JsonSchema): boolean {
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];

  return types.includes(NULL_TYPE) || (schema.anyOf ?? []).some((member) => member.type === NULL_TYPE);
}

/**
 * The schema of the value when it is not `null`: the one alternative left once `null` is set aside.
 * `schema` itself when it has no such single alternative.
 */
export function valueSchema(schema: JsonSchema): JsonSchema {
  const [value, ...others] = (schema.anyOf ?? []).filter((member) => member.type !== NULL_TYPE);

  return value === undefined || others.length > 0 ? schema : value;
}
