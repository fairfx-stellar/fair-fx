import { z } from 'zod';
import type { JsonSchema } from './reference.types.ts';

/**
 * Takes the pattern off a schema that names a format. zod spells a date or a time as a pattern longer
 * than the rest of the schema, and the format says the same to a reader.
 */
export function dropFormatPattern({ jsonSchema }: { readonly jsonSchema: z.core.JSONSchema.JSONSchema }): void {
  if (jsonSchema.format !== undefined) {
    delete jsonSchema.pattern;
  }
}

/**
 * Lets an object hold fields the schema does not name. zod closes every object of an answer, but the API
 * may add a field to one later, and a client that checks answers against the document must not refuse it.
 */
export function openObject({ jsonSchema }: { readonly jsonSchema: z.core.JSONSchema.JSONSchema }): void {
  if (jsonSchema.additionalProperties === false) {
    delete jsonSchema.additionalProperties;
  }
}

/** `schema` as JSON Schema: what a request sends (`input`) or what an answer carries (`output`). */
export function jsonSchemaOf(schema: z.ZodType, io: 'input' | 'output'): JsonSchema {
  const jsonSchema = z.toJSONSchema(schema, {
    io,
    override: (written) => {
      dropFormatPattern(written);
      if (io === 'output') {
        openObject(written);
      }
    },
  });
  delete jsonSchema.$schema;

  return jsonSchema;
}

/** A member of a JSON Schema as a schema. JSON Schema also lets it be `true` or `false`, which zod never writes. */
export function asSchema(member: JsonSchema | boolean | undefined): JsonSchema {
  return typeof member === 'object' ? member : {};
}
