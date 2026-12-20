import {
  ApiErrorCode,
  ApiPath,
  MAX_EXPORT_SECONDS,
  MAX_HISTORY_SECONDS,
  healthResponseSchema,
  historyResponseSchema,
  pairsResponseSchema,
  ratesResponseSchema,
  safeSizeResponseSchema,
} from '@fair-fx/api-schema';
import { EXPORT_CSV_HEADER } from '@fair-fx/db/reads';
import { exportQuerySchema } from '../export/index.ts';
import { historyQuerySchema } from '../history/index.ts';
import { ratesQuerySchema } from '../rates/index.ts';
import { SECONDS_PER_DAY } from '../request/index.ts';
import { safeSizeQuerySchema } from '../safe-size/index.ts';
import { jsonSchemaOf } from './json-schema.ts';
import type { EndpointDoc } from './reference.types.ts';

/** Every endpoint, in the order the reference lists them. */
export const ENDPOINT_DOCS: readonly EndpointDoc[] = [
  {
    path: ApiPath.Pairs,
    operationId: 'getPairs',
    summary: 'What the collector quotes',
    description:
      'The pairs with their pinned tokens, the ladder of sizes and the directions. Read from the configuration, ' +
      'so it answers before any run is stored.',
    query: null,
    response: jsonSchemaOf(pairsResponseSchema, 'output'),
    errors: [],
  },
  {
    path: ApiPath.Rates,
    operationId: 'getRates',
    summary: 'What each venue would pay for one size',
    description:
      'Per venue: what it quoted for the amount in the latest run, the rate, the shortfall and the status, with ' +
      'the reference price the run compared them with.',
    query: jsonSchemaOf(ratesQuerySchema, 'input'),
    response: jsonSchemaOf(ratesResponseSchema, 'output'),
    errors: [ApiErrorCode.NoRun],
  },
  {
    path: ApiPath.SafeSize,
    operationId: 'getSafeSize',
    summary: 'The largest size inside a limit',
    description:
      'Per venue: the largest rung of the ladder inside the limit in the latest run, every smaller rung being ' +
      'inside it too.',
    query: jsonSchemaOf(safeSizeQuerySchema, 'input'),
    response: jsonSchemaOf(safeSizeResponseSchema, 'output'),
    errors: [ApiErrorCode.NoRun],
  },
  {
    path: ApiPath.History,
    operationId: 'getHistory',
    summary: 'One venue at one size, run after run',
    description:
      'What one venue answered for the amount in each run of the range. `from` must be before `to`, and the two at ' +
      `most ${MAX_HISTORY_SECONDS / SECONDS_PER_DAY} days apart. A range with no run answers with no points.`,
    query: jsonSchemaOf(historyQuerySchema, 'input'),
    response: jsonSchemaOf(historyResponseSchema, 'output'),
    errors: [],
  },
  {
    path: ApiPath.Health,
    operationId: 'getHealth',
    summary: 'The latest run and how each venue answered',
    description:
      'When the latest run started, and how many of its quotes each venue answered `ok`, `no_route` or `error`.',
    query: null,
    response: jsonSchemaOf(healthResponseSchema, 'output'),
    errors: [ApiErrorCode.NoRun],
  },
  {
    path: ApiPath.Export,
    operationId: 'getExport',
    summary: 'Every stored quote of a pair, as CSV',
    description:
      'Every stored quote of the pair in the range, a line each, after a header line that names the columns: ' +
      `\`${EXPORT_CSV_HEADER.trim()}\`. \`from\` must be before \`to\`, and the two at most ` +
      `${MAX_EXPORT_SECONDS / SECONDS_PER_DAY} days apart. A range with no run answers the header alone. The ` +
      'answer is sent as it is read, so a connection that is cut leaves an incomplete file. A client that stops ' +
      'reading is cut. A HEAD request is not answered.',
    query: jsonSchemaOf(exportQuerySchema, 'input'),
    response: null,
    errors: [ApiErrorCode.Busy],
  },
];
