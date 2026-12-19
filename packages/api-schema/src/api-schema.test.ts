import {
  ApiErrorCode,
  errorResponseSchema,
  healthResponseSchema,
  historyResponseSchema,
  pairsResponseSchema,
  ratesResponseSchema,
  safeSizeResponseSchema,
} from '@fair-fx/api-schema';
import {
  buildHealthResponse,
  buildHistoryResponse,
  buildPairsResponse,
  buildRatesResponse,
  buildSafeSizeResponse,
} from '@fair-fx/api-schema/testing';

describe('the response schemas', () => {
  it.each([
    { name: 'pairs', schema: pairsResponseSchema, response: buildPairsResponse() },
    { name: 'health', schema: healthResponseSchema, response: buildHealthResponse() },
    { name: 'rates', schema: ratesResponseSchema, response: buildRatesResponse() },
    { name: 'rates of a run with no reference', schema: ratesResponseSchema, response: buildRatesResponse({ reference: null }) },
    { name: 'safe-size', schema: safeSizeResponseSchema, response: buildSafeSizeResponse() },
    { name: 'history', schema: historyResponseSchema, response: buildHistoryResponse() },
    { name: 'history with no point', schema: historyResponseSchema, response: buildHistoryResponse({ points: [] }) },
    { name: 'error', schema: errorResponseSchema, response: { error: { code: ApiErrorCode.NoRun, message: 'No run is stored yet.' } } },
  ])('reads a $name response as it is', ({ schema, response }) => {
    expect(schema.parse(response)).toEqual(response);
  });

  it('keeps a field a later version of the API adds out of what it reads', () => {
    const read = healthResponseSchema.parse({ ...buildHealthResponse(), ledger: 65_680_158 });

    expect(read).toEqual(buildHealthResponse());
  });

  it.each([
    { what: 'an amount written as a number', response: { ...buildRatesResponse(), amount: 100 } },
    { what: 'a time that is not ISO 8601 in UTC', response: buildRatesResponse({ run_time: '2026-11-26 08:56' }) },
    { what: 'a reference state core does not name', response: { ...buildRatesResponse(), reference_state: 'open' } },
    { what: 'no stale flag', response: { ...buildRatesResponse(), stale: undefined } },
  ])('refuses a rates response with $what', ({ response }) => {
    expect(ratesResponseSchema.safeParse(response).success).toBe(false);
  });

  it('refuses an error code the API does not name', () => {
    const read = errorResponseSchema.safeParse({ error: { code: 'teapot', message: 'no' } });

    expect(read.success).toBe(false);
  });
});
