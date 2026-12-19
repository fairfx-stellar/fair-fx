import { apiPlan, buildServer, livePorts } from '@fair-fx/api';
import { buildApiLimits, NOW } from '@fair-fx/api/testing';
import {
  ApiPath,
  healthResponseSchema,
  historyResponseSchema,
  ratesResponseSchema,
  safeSizeResponseSchema,
} from '@fair-fx/api-schema';
import { buildHealthResponse, buildHistoryResponse, buildRatesResponse, buildSafeSizeResponse } from '@fair-fx/api-schema/testing';
import { ReferenceState, VenueId } from '@fair-fx/core';
import { buildPairsConfig } from '@fair-fx/core/testing';
import {
  buildFinishedRun,
  buildNoRouteQuoteSample,
  buildPricedQuoteSample,
  openMigratedDatabase,
  type TestDatabase,
} from '@fair-fx/db/testing';
import { writeRun } from '@fair-fx/db/writes';

const SWAP = { pair: 'USDC/EURC', direction: 'base_to_quote' };
const SOROSWAP_AT_250 = buildPricedQuoteSample({ venue: VenueId.Soroswap, amountIn: 2_500_000_000n });
const SDEX_AT_250 = buildPricedQuoteSample({ amountIn: 2_500_000_000n });

// The API over runs the collector's own write stored: the SQL, the row shapes and the responses in one pass.
describe('the API over stored runs', () => {
  let testDatabase: TestDatabase;

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
    const { database } = testDatabase;
    await writeRun(
      database,
      buildFinishedRun({ quotes: [buildPricedQuoteSample(), SDEX_AT_250, buildNoRouteQuoteSample(), SOROSWAP_AT_250] }),
    );
    await writeRun(
      database,
      buildFinishedRun({
        slot: new Date('2026-11-26T08:50:00.000Z'),
        startedAt: new Date('2026-11-26T08:51:00.000Z'),
        referenceState: ReferenceState.Unknown,
        references: [],
        quotes: [buildNoRouteQuoteSample({ venue: VenueId.Sdex })],
      }),
    );
  });

  afterEach(() => testDatabase.database.end());

  it.each([
    { url: ApiPath.Health, query: {}, schema: healthResponseSchema, answer: buildHealthResponse() },
    { url: ApiPath.Rates, query: { ...SWAP, amount: '100' }, schema: ratesResponseSchema, answer: buildRatesResponse() },
    {
      url: ApiPath.SafeSize,
      query: { ...SWAP, max_shortfall_bps: '100' },
      schema: safeSizeResponseSchema,
      answer: buildSafeSizeResponse(),
    },
  ])('answers $url from the run with the latest slot', async ({ url, query, schema, answer }) => {
    const ports = { ...livePorts(testDatabase.database), now: () => NOW };
    const server = await buildServer(ports, apiPlan(buildPairsConfig()), buildApiLimits());

    const response = await server.inject({ method: 'GET', url, query });

    expect(response.statusCode).toBe(200);
    expect(schema.parse(response.json())).toEqual(answer);
  });

  it('answers /v1/history with a point per run of the range, oldest first', async () => {
    const server = await buildServer(livePorts(testDatabase.database), apiPlan(buildPairsConfig()), buildApiLimits());
    const query = { ...SWAP, venue: 'sdex', amount: '100', from: '2026-11-26', to: '2026-11-27' };

    const response = await server.inject({ method: 'GET', url: ApiPath.History, query });

    const unpriced = { status: 'no_route', cause: 'no_path', amount_out: null, shortfall_bps: null };
    expect(response.statusCode).toBe(200);
    expect(historyResponseSchema.parse(response.json())).toEqual({
      ...buildHistoryResponse(),
      points: [
        { run_time: '2026-11-26T08:51:00.000Z', reference_state: 'unknown', ...unpriced },
        buildHistoryResponse().points[0],
      ],
    });
  });

  it('answers /v1/export.csv with a line per stored quote of the range, oldest run first', async () => {
    const server = await buildServer(livePorts(testDatabase.database), apiPlan(buildPairsConfig()), buildApiLimits());
    const query = { pair: 'USDC/EURC', from: '2026-11-26', to: '2026-11-27' };

    const response = await server.inject({ method: 'GET', url: ApiPath.Export, query });

    const lines = response.body.trimEnd().split('\r\n').map((line) => line.split(','));
    expect(response.statusCode).toBe(200);
    expect(lines[0]?.slice(0, 3)).toEqual(['slot', 'started_at', 'ledger']);
    expect(lines.slice(1).map((fields) => [fields[0], fields[6], fields[7], fields[9], fields[14]])).toEqual([
      ['2026-11-26T08:50:00.000Z', 'sdex', '1000000000', 'no_route', ''],
      ['2026-11-26T08:55:00.000Z', 'sdex', '1000000000', 'ok', 'EUR'],
      ['2026-11-26T08:55:00.000Z', 'sdex', '2500000000', 'ok', 'EUR'],
      ['2026-11-26T08:55:00.000Z', 'soroswap', '1000000000', 'no_route', 'EUR'],
      ['2026-11-26T08:55:00.000Z', 'soroswap', '2500000000', 'ok', 'EUR'],
    ]);
  });
});
