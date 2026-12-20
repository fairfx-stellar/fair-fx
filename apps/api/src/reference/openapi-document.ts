import { errorResponseSchema } from '@fair-fx/api-schema';
import type { ApiLimits } from '../limit/index.ts';
import type { ApiPlan } from '../plan/index.ts';
import { apiDescription } from './api-description.ts';
import { ENDPOINT_DOCS } from './endpoint-docs.constants.ts';
import { jsonSchemaOf } from './json-schema.ts';
import { operationOf } from './operation-of.ts';
import { API_TITLE, API_VERSION, ERROR_SCHEMA_NAME, OPENAPI_VERSION, SERVER_URL } from './reference.constants.ts';
import type { OpenApiDocument } from './reference.types.ts';

/**
 * The API as an OpenAPI document, written from the schemas the endpoints read and answer through, with
 * the pairs and sizes of `plan` and the numbers of `limits`: it describes the API that is running.
 */
export function openApiDocument(plan: ApiPlan, limits: ApiLimits): OpenApiDocument {
  return {
    openapi: OPENAPI_VERSION,
    info: { title: API_TITLE, version: API_VERSION, description: apiDescription(plan, limits) },
    servers: [{ url: SERVER_URL }],
    security: [],
    paths: Object.fromEntries(ENDPOINT_DOCS.map((doc) => [doc.path, { get: operationOf(doc, plan) }])),
    components: { schemas: { [ERROR_SCHEMA_NAME]: jsonSchemaOf(errorResponseSchema, 'output') } },
  };
}
