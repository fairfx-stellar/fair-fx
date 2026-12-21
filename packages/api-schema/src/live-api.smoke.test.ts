import {
  ApiPath,
  healthResponseSchema,
  historyResponseSchema,
  pairsResponseSchema,
  ratesResponseSchema,
  ReferencePath,
  safeSizeResponseSchema,
} from '@fair-fx/api-schema';
import { getLive, readableJson } from '@fair-fx/api-schema/testing';
import { readEnv } from '@fair-fx/core/node';

// Calls the public API on Google Cloud, so it needs the network:
// FAIRFX_SMOKE=1 pnpm --filter @fair-fx/api-schema test smoke
// FAIRFX_API_URL points it at another deployment.
const SMOKE = readEnv('FAIRFX_SMOKE') === '1';
const API_URL = readEnv('FAIRFX_API_URL') ?? 'https://api-453742152970.us-east4.run.app';
const SWAP = { pair: 'USDC/EURC', direction: 'base_to_quote' };
const HOUR_MS = 3_600_000;
// The service has no instance while nobody calls it, so the first call waits for one to start: 5.7 s on
// 2026-12-21, past the 5 s a test gets by default.
const LIVE_TIMEOUT_MS = 30_000;

describe.skipIf(!SMOKE)('the live API', { timeout: LIVE_TIMEOUT_MS }, () => {
  const lastHour = {
    from: new Date(Date.now() - HOUR_MS).toISOString(),
    to: new Date().toISOString(),
  };

  it('lists USDC/EURC on mainnet', async () => {
    const pairs = pairsResponseSchema.parse(await readableJson(await getLive(API_URL, ApiPath.Pairs)));

    expect(pairs.network).toBe('mainnet');
    expect(pairs.pairs.map((pair) => pair.pair)).toContain('USDC/EURC');
  });

  it('serves a run the collector stored in the last 15 minutes', async () => {
    const health = healthResponseSchema.parse(await readableJson(await getLive(API_URL, ApiPath.Health)));

    expect(health.stale).toBe(false);
    expect(health.venues.length).toBeGreaterThan(0);
  });

  it('answers the rates and the safe size of USDC/EURC in the shapes api-schema gives', async () => {
    const rates = ratesResponseSchema.parse(
      await readableJson(await getLive(API_URL, ApiPath.Rates, { ...SWAP, amount: '1000' })),
    );
    const safeSize = safeSizeResponseSchema.parse(
      await readableJson(
        await getLive(API_URL, ApiPath.SafeSize, {
          ...SWAP,
          max_shortfall_bps: '100',
        }),
      ),
    );

    expect(rates.venues.length).toBeGreaterThan(0);
    expect(safeSize.venues.length).toBeGreaterThan(0);
  });

  it('answers the last hour of SDEX at 1,000 USDC', async () => {
    const query = { ...SWAP, venue: 'sdex', amount: '1000', ...lastHour };

    const history = historyResponseSchema.parse(await readableJson(await getLive(API_URL, ApiPath.History, query)));

    expect(history.points.length).toBeGreaterThan(0);
  });

  it('exports the last hour of USDC/EURC as CSV', async () => {
    const response = await getLive(API_URL, ApiPath.Export, {
      pair: 'USDC/EURC',
      ...lastHour,
    });

    expect(response.status).toBe(200);
    expect((await response.text()).split('\n').length).toBeGreaterThan(2);
  });

  it('describes itself as a page and as an OpenAPI document', async () => {
    const page = await getLive(API_URL, ReferencePath.Page);
    const document = await readableJson(await getLive(API_URL, ReferencePath.Document));

    expect(page.status).toBe(200);
    expect(document).toMatchObject({ openapi: expect.any(String) });
  });
});
