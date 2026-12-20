import { ERROR_STATUS, type ApiErrorCode } from '@fair-fx/api-schema';
import { ERROR_MEANING, ERROR_SCHEMA_REF, JSON_MEDIA } from './reference.constants.ts';
import type { OpenApiResponse } from './reference.types.ts';

/** The answers that say each of `codes`, by HTTP status. */
export function errorResponses(codes: readonly ApiErrorCode[]): Record<string, OpenApiResponse> {
  return Object.fromEntries(
    codes.map((code) => [
      String(ERROR_STATUS[code]),
      { description: `\`${code}\`: ${ERROR_MEANING[code]}`, content: { [JSON_MEDIA]: { schema: { $ref: ERROR_SCHEMA_REF } } } },
    ]),
  );
}
