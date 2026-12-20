import type { ApiPlan } from '../plan/index.ts';
import { asSchema } from './json-schema.ts';
import type { JsonSchema, OpenApiParameter } from './reference.types.ts';
import { servedValues } from './served-values.ts';

/** The query parameters `query` reads, each with the values `plan` allows when the schema cannot list them. */
export function parametersOf(query: JsonSchema, plan: ApiPlan): OpenApiParameter[] {
  const { properties = {}, required = [] } = query;
  const served = servedValues(plan);

  return Object.entries(properties).map(([name, property]) => {
    const { description = '', ...schema } = asSchema(property);
    const values = served[name];

    return {
      name,
      in: 'query',
      required: required.includes(name),
      description,
      schema: values === undefined ? schema : { ...schema, enum: [...values] },
    };
  });
}
