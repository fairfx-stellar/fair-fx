import type { ApiErrorCode, ApiPath } from '@fair-fx/api-schema';

/** The keywords of a JSON Schema the reference reads or writes. Where JSON Schema takes a schema it also takes a boolean. */
export interface JsonSchema {
  readonly $ref?: string;
  readonly type?: string | readonly string[];
  readonly format?: string;
  readonly description?: string;
  readonly enum?: readonly (string | number | boolean | null)[];
  readonly anyOf?: readonly JsonSchema[];
  readonly items?: JsonSchema | boolean | readonly (JsonSchema | boolean)[];
  /** By field name. */
  readonly properties?: Readonly<Record<string, JsonSchema | boolean>>;
  readonly required?: readonly string[];
}

/** What the reference says of one endpoint, besides what its schemas say. */
export interface EndpointDoc {
  readonly path: ApiPath;
  /** The name a tool gives the function that calls it. Clients are generated with it, so it does not change. */
  readonly operationId: string;
  readonly summary: string;
  readonly description: string;
  /** What its query string may hold, as the schema it is read through. `null`: it takes no parameter. */
  readonly query: JsonSchema | null;
  /** Its 200 answer, as the schema the answer is written to. `null`: it answers CSV, not JSON. */
  readonly response: JsonSchema | null;
  /** The error codes of its own, besides those every endpoint answers and `bad_request` for a query. */
  readonly errors: readonly ApiErrorCode[];
}

export interface OpenApiParameter {
  readonly name: string;
  readonly in: 'query';
  readonly required: boolean;
  readonly description: string;
  readonly schema: JsonSchema;
}

export interface OpenApiResponse {
  readonly description: string;
  /** By media type. */
  readonly content: Readonly<Record<string, { readonly schema: JsonSchema }>>;
}

export interface OpenApiOperation {
  readonly operationId: string;
  readonly summary: string;
  readonly description: string;
  readonly parameters: readonly OpenApiParameter[];
  /** By HTTP status. */
  readonly responses: Readonly<Record<string, OpenApiResponse>>;
}

/** The part of an OpenAPI 3.1 document the API writes: every endpoint answers a GET. */
export interface OpenApiDocument {
  readonly openapi: string;
  readonly info: { readonly title: string; readonly version: string; readonly description: string };
  readonly servers: readonly { readonly url: string }[];
  /** Empty: no endpoint asks who is calling. */
  readonly security: readonly never[];
  /** By path. */
  readonly paths: Readonly<Record<string, { readonly get: OpenApiOperation }>>;
  readonly components: { readonly schemas: Readonly<Record<string, JsonSchema>> };
}

/** One field of an answer as the page lists it. `name` is its path, like `venues[].amount_out`. */
export interface FieldRow {
  readonly name: string;
  readonly type: string;
  readonly description: string;
}
