import { ApiErrorCode } from '@fair-fx/api-schema';
import type { ApiPlan } from '../plan/index.ts';
import { errorResponses } from './error-responses.ts';
import { parametersOf } from './parameters-of.ts';
import { COMMON_ERRORS, CSV_MEDIA, JSON_MEDIA, SUCCESS_STATUS } from './reference.constants.ts';
import type { EndpointDoc, OpenApiOperation } from './reference.types.ts';

/** `doc` as the GET of its path, with the parameter values `plan` allows. */
export function operationOf(doc: EndpointDoc, plan: ApiPlan): OpenApiOperation {
  const errors = [
    ...(doc.query === null ? [] : [ApiErrorCode.BadRequest]),
    ...COMMON_ERRORS,
    ...doc.errors,
  ];

  return {
    operationId: doc.operationId,
    summary: doc.summary,
    description: doc.description,
    parameters: doc.query === null ? [] : parametersOf(doc.query, plan),
    responses: {
      [SUCCESS_STATUS]: {
        description: doc.response === null ? 'The quotes as RFC 4180 CSV.' : 'The answer.',
        content:
          doc.response === null
            ? { [CSV_MEDIA]: { schema: { type: 'string' } } }
            : { [JSON_MEDIA]: { schema: doc.response } },
      },
      ...errorResponses(errors),
    },
  };
}
