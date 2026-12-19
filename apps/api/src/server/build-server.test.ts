import { getFrom } from '@fair-fx/api/testing';
import {
  ApiPath,
  healthResponseSchema,
  historyResponseSchema,
  pairsResponseSchema,
  ratesResponseSchema,
  safeSizeResponseSchema,
} from '@fair-fx/api-schema';
import { buildHealthResponse, buildHistoryResponse, buildRatesResponse, buildSafeSizeResponse } from '@fair-fx/api-schema/testing';
import { EURC, USDC } from '@fair-fx/core/testing';
import { buildHistoryRow, buildLatestQuoteRow, buildLatestQuotes, buildRunHealth } from '@fair-fx/db/testing';

const SWAP = { pair: 'USDC/EURC', direction: 'base_to_quote' };
const NO_ROUTE = { venue: 'soroswap', status: 'no_route', cause: 'no_path', amount_out: null, shortfall_bps: null };

describe('the endpoints', () => {
  it('GET /v1/pairs lists the pair with its pinned tokens, the ladder and both directions', async () => {
    const { status, body } = await getFrom({}, ApiPath.Pairs);

    expect(status).toBe(200);
    expect(pairsResponseSchema.parse(body)).toEqual({
      network: 'mainnet',
      ladder: ['100', '250', '500', '1000', '2500', '5000', '10000', '25000', '50000', '100000'],
      directions: ['base_to_quote', 'quote_to_base'],
      pairs: [{ pair: 'USDC/EURC', base: USDC, quote: EURC }],
    });
  });

  it('GET /v1/health counts how each venue answered in the latest run', async () => {
    const venues = [
      { venue: 'sdex', status: 'ok', quotes: 2 },
      { venue: 'soroswap', status: 'no_route', quotes: 1 },
      { venue: 'soroswap', status: 'ok', quotes: 1 },
    ];

    const { status, body } = await getFrom({ health: () => Promise.resolve(buildRunHealth({ venues })) }, ApiPath.Health);

    expect(status).toBe(200);
    expect(healthResponseSchema.parse(body)).toEqual(buildHealthResponse());
  });

  it('GET /v1/rates answers with every venue at the rung asked for, in whole units, and leaves the other rungs out', async () => {
    const quotes = [
      buildLatestQuoteRow(),
      buildLatestQuoteRow({ amount_in: '2500000000', amount_out: '2290000000' }),
      buildLatestQuoteRow(NO_ROUTE),
    ];
    const latestQuotes = vi.fn(() => Promise.resolve(buildLatestQuotes({ quotes })));

    const { status, body } = await getFrom({ latestQuotes }, ApiPath.Rates, { ...SWAP, amount: '100' });

    expect(status).toBe(200);
    expect(ratesResponseSchema.parse(body)).toEqual(buildRatesResponse());
    expect(latestQuotes).toHaveBeenCalledWith({ ...SWAP, referenceSource: 'reflector_fx', referenceSymbol: 'EUR' });
  });

  it('GET /v1/rates answers with no reference and no shortfall for a run that read no price', async () => {
    const reference = { status: 'unavailable', price: null, decimals: null, oracle_time: null, expires_at: null };
    const latest = buildLatestQuotes({ reference, quotes: [buildLatestQuoteRow({ shortfall_bps: null })] });

    const { body } = await getFrom({ latestQuotes: () => Promise.resolve(latest) }, ApiPath.Rates, { ...SWAP, amount: '100' });

    expect(ratesResponseSchema.parse(body)).toMatchObject({
      reference: null,
      venues: [{ venue: 'sdex', status: 'ok', amount_out: '91.8509809', shortfall_bps: null }],
    });
  });

  it('GET /v1/safe-size answers with the largest rung each venue quoted inside the limit', async () => {
    const quotes = [
      buildLatestQuoteRow(),
      buildLatestQuoteRow({ amount_in: '2500000000', shortfall_bps: 100 }),
      buildLatestQuoteRow({ amount_in: '5000000000', shortfall_bps: 101 }),
      buildLatestQuoteRow(NO_ROUTE),
      buildLatestQuoteRow({ venue: 'soroswap', amount_in: '2500000000', shortfall_bps: 5 }),
    ];
    const latest = () => Promise.resolve(buildLatestQuotes({ quotes }));

    const { status, body } = await getFrom({ latestQuotes: latest }, ApiPath.SafeSize, { ...SWAP, max_shortfall_bps: '100' });

    expect(status).toBe(200);
    expect(safeSizeResponseSchema.parse(body)).toEqual(buildSafeSizeResponse());
  });

  it('GET /v1/history answers with what the venue said for the rung, run after run', async () => {
    const closed = buildHistoryRow({
      started_at: new Date('2026-11-26T09:01:00.000Z'),
      reference_state: 'closed',
      ...NO_ROUTE,
    });
    const history = vi.fn(() => Promise.resolve([buildHistoryRow(), closed]));
    const query = { ...SWAP, venue: 'sdex', amount: '100', from: '2026-11-26', to: '2026-11-27T00:00:00Z' };

    const { status, body } = await getFrom({ history }, ApiPath.History, query);

    expect(status).toBe(200);
    expect(historyResponseSchema.parse(body)).toEqual(buildHistoryResponse());
    expect(history).toHaveBeenCalledWith({
      ...SWAP,
      venue: 'sdex',
      amountIn: 1_000_000_000n,
      from: new Date('2026-11-26T00:00:00.000Z'),
      to: new Date('2026-11-27T00:00:00.000Z'),
    });
  });

  it('GET /v1/history answers with no points for a range with no run', async () => {
    const query = { ...SWAP, venue: 'sdex', amount: '100', from: '2026-11-26', to: '2026-11-27' };

    const { status, body } = await getFrom({ history: () => Promise.resolve([]) }, ApiPath.History, query);

    expect(status).toBe(200);
    expect(historyResponseSchema.parse(body)).toEqual(buildHistoryResponse({ points: [] }));
  });
});
