import { getFrom, serverOver } from '@fair-fx/api/testing';
import { ApiPath, errorResponseSchema } from '@fair-fx/api-schema';

const SWAP = { pair: 'USDC/EURC', direction: 'base_to_quote' };
const RATES = { ...SWAP, amount: '100' };
const SAFE_SIZE = { ...SWAP, max_shortfall_bps: '100' };
const HISTORY = { ...SWAP, venue: 'sdex', amount: '100', from: '2026-11-26', to: '2026-11-27' };

describe('a request the API refuses', () => {
  it.each([
    { what: 'no pair', url: ApiPath.Rates, query: { direction: 'base_to_quote', amount: '100' }, says: 'pair' },
    { what: 'a pair it does not serve', url: ApiPath.Rates, query: { ...RATES, pair: 'USDC/XLM' }, says: 'expected one of USDC/EURC, got USDC/XLM' },
    { what: 'a direction core does not name', url: ApiPath.Rates, query: { ...RATES, direction: 'sideways' }, says: 'direction' },
    { what: 'an amount between two rungs', url: ApiPath.Rates, query: { ...RATES, amount: '150' }, says: 'expected one of 100, 250, 500' },
    { what: 'an amount with decimals', url: ApiPath.Rates, query: { ...RATES, amount: '100.5' }, says: 'whole number of units' },
    { what: 'a parameter it does not know', url: ApiPath.Rates, query: { ...RATES, venue: 'sdex' }, says: 'venue' },
    { what: 'no limit', url: ApiPath.SafeSize, query: SWAP, says: 'max_shortfall_bps' },
    { what: 'a limit below zero', url: ApiPath.SafeSize, query: { ...SAFE_SIZE, max_shortfall_bps: '-1' }, says: 'whole number of basis points' },
    { what: 'a limit over 10,000 bps', url: ApiPath.SafeSize, query: { ...SAFE_SIZE, max_shortfall_bps: '10001' }, says: 'max_shortfall_bps' },
    { what: 'a venue core does not name', url: ApiPath.History, query: { ...HISTORY, venue: 'binance' }, says: 'venue' },
    { what: 'a time that is not ISO 8601', url: ApiPath.History, query: { ...HISTORY, from: 'yesterday' }, says: 'from' },
    { what: 'a range that ends where it starts', url: ApiPath.History, query: { ...HISTORY, to: '2026-11-26' }, says: 'from must be before to' },
    { what: 'a range of 7 days and a second', url: ApiPath.History, query: { ...HISTORY, to: '2026-12-03T00:00:01Z' }, says: 'at most 7 days apart' },
  ])('answers 400 and says why for $what', async ({ url, query, says }) => {
    const ports = { latestQuotes: vi.fn(), history: vi.fn() };

    const { status, body } = await getFrom(ports, url, query);

    expect(status).toBe(400);
    expect(errorResponseSchema.parse(body).error).toEqual({ code: 'bad_request', message: expect.stringContaining(says) });
    expect(ports.latestQuotes).not.toHaveBeenCalled();
    expect(ports.history).not.toHaveBeenCalled();
  });

  it('names every parameter that is wrong, on one line', async () => {
    const { body } = await getFrom({}, ApiPath.Rates, { pair: 'USDC/EURC', amount: '0', limit: '5' });

    expect(errorResponseSchema.parse(body).error.message).toBe(
      'direction: Invalid option: expected one of "base_to_quote"|"quote_to_base"; ' +
        'amount: expected a whole number of units, like 10000; query: Unrecognized key: "limit"',
    );
  });

  it('reads a history of exactly 7 days', async () => {
    const { status } = await getFrom({}, ApiPath.History, { ...HISTORY, to: '2026-12-03' });

    expect(status).toBe(200);
  });

  it.each([
    { url: ApiPath.Health, query: {} },
    { url: ApiPath.Rates, query: RATES },
    { url: ApiPath.SafeSize, query: SAFE_SIZE },
  ])('answers 503 on $url while no run is stored', async ({ url, query }) => {
    const none = () => Promise.resolve(null);

    const { status, body } = await getFrom({ latestQuotes: none, health: none }, url, query);

    expect(status).toBe(503);
    expect(errorResponseSchema.parse(body).error.code).toBe('no_run');
  });

  it('answers 500 without the cause when the database fails, and logs the cause', async () => {
    const failure = new Error('password authentication failed for user "fairfx" at 10.4.0.7');
    const logged: string[] = [];
    const logger = { level: 'error', stream: { write: (line: string) => logged.push(line) } };
    const server = await serverOver({ health: () => Promise.reject(failure) }, {}, { logger });

    const response = await server.inject({ method: 'GET', url: ApiPath.Health });

    expect(response.statusCode).toBe(500);
    expect(errorResponseSchema.parse(response.json()).error.code).toBe('internal');
    expect(response.body).not.toMatch(/fairfx|10\.4\.0\.7|password/);
    expect(logged.join('')).toContain('password authentication failed');
  });

  it.each([
    { what: 'a path with no endpoint', method: 'GET', url: '/v1/venues' },
    { what: 'a method other than GET', method: 'POST', url: ApiPath.Rates },
  ] as const)('answers 404 for $what', async ({ method, url }) => {
    const server = await serverOver();

    const response = await server.inject({ method, url });

    expect(response.statusCode).toBe(404);
    expect(errorResponseSchema.parse(response.json()).error.code).toBe('not_found');
  });

  it('answers 400 for a URL it cannot decode', async () => {
    const { status, body } = await getFrom({}, '/v1/%zz');

    expect(status).toBe(400);
    expect(errorResponseSchema.parse(body).error).toEqual({ code: 'bad_request', message: expect.stringContaining('/v1/%zz') });
  });
});
