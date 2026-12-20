import { PARAMETER_EXAMPLES } from './reference.constants.ts';
import type { OpenApiParameter } from './reference.types.ts';

/** A value `parameter` takes: the first its schema lists, or the example kept for its name. `null` when it has neither. */
export function exampleValue(parameter: OpenApiParameter): string | null {
  const [value = PARAMETER_EXAMPLES[parameter.name]] = parameter.schema.enum ?? [];

  return value === undefined ? null : String(value);
}

/** A request of `path` that names every one of `parameters` that has a value to show. */
export function exampleUrl(path: string, parameters: readonly OpenApiParameter[]): string {
  const query = parameters.flatMap((parameter) => {
    const value = exampleValue(parameter);

    return value === null ? [] : [`${parameter.name}=${encodeURI(value)}`];
  });

  return query.length === 0 ? path : `${path}?${query.join('&')}`;
}
