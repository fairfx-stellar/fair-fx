import { serverOver } from '@fair-fx/api/testing';
import { ApiPath, errorResponseSchema } from '@fair-fx/api-schema';
import { buildExportRow, pagesOf } from '@fair-fx/db/testing';

const EXPORT = { pair: 'USDC/EURC', from: '2026-11-26', to: '2026-11-27' };
const JSON_TYPE = { 'content-type': 'application/json' };
const OVER_1_MB = JSON.stringify('a'.repeat(1_100_000));

describe('the limit on requests from one address', () => {
  it('answers 429 once the address is over it, whatever the path, and says when to come back', async () => {
    const server = await serverOver({}, { requestsPerMinute: 2 });

    const first = await server.inject({ method: 'GET', url: ApiPath.Pairs });
    const second = await server.inject({ method: 'GET', url: '/v1/venues' });
    const third = await server.inject({ method: 'GET', url: ApiPath.Health });

    expect([first.statusCode, second.statusCode, third.statusCode]).toEqual([200, 404, 429]);
    expect(errorResponseSchema.parse(third.json()).error).toEqual({
      code: 'rate_limited',
      message: 'Too many requests from this address. Try again in 1 minute.',
    });
    expect(third.headers['retry-after']).toBe('60');
  });

  it.each([
    { what: 'a URL it cannot decode', request: { method: 'GET', url: '/v1/%zz' }, status: 400 },
    { what: 'a body that is not the JSON it says', request: { method: 'POST', url: ApiPath.Rates, headers: JSON_TYPE, payload: '{' }, status: 404 },
    { what: 'a body over 1 MB', request: { method: 'POST', url: ApiPath.Rates, headers: JSON_TYPE, payload: OVER_1_MB }, status: 404 },
  ] as const)('counts a request with $what', async ({ request, status }) => {
    const server = await serverOver({}, { requestsPerMinute: 1 });

    const first = await server.inject(request);
    const again = await server.inject(request);
    const elsewhere = await server.inject({ method: 'GET', url: ApiPath.Pairs });

    expect([first.statusCode, again.statusCode, elsewhere.statusCode]).toEqual([status, 429, 429]);
    expect(errorResponseSchema.parse(again.json()).error.code).toBe('rate_limited');
    expect(again.headers['retry-after']).toBe('60');
  });

  it('counts each address on its own', async () => {
    const server = await serverOver({}, { requestsPerMinute: 1 });

    const first = await server.inject({ method: 'GET', url: ApiPath.Pairs, remoteAddress: '203.0.113.7' });
    const other = await server.inject({ method: 'GET', url: ApiPath.Pairs, remoteAddress: '203.0.113.8' });
    const again = await server.inject({ method: 'GET', url: ApiPath.Pairs, remoteAddress: '203.0.113.7' });

    expect([first.statusCode, other.statusCode, again.statusCode]).toEqual([200, 200, 429]);
  });

  it('counts exports apart: an address over the export limit is still answered elsewhere', async () => {
    const exportPages = vi.fn(() => pagesOf([buildExportRow()]));
    const server = await serverOver({ exportPages }, { exportsPerHour: 1 });

    const first = await server.inject({ method: 'GET', url: ApiPath.Export, query: EXPORT });
    const second = await server.inject({ method: 'GET', url: ApiPath.Export, query: EXPORT });
    const elsewhere = await server.inject({ method: 'GET', url: ApiPath.Pairs });

    expect([first.statusCode, second.statusCode, elsewhere.statusCode]).toEqual([200, 429, 200]);
    expect(errorResponseSchema.parse(second.json()).error.code).toBe('rate_limited');
    expect(second.headers['retry-after']).toBe('3600');
    expect(exportPages).toHaveBeenCalledOnce();
  });

  it('counts the clients behind a proxy it trusts apart, by the address the proxy names', async () => {
    const server = await serverOver({}, { requestsPerMinute: 1 }, { trustProxy: '127.0.0.1' });
    const from = (client: string) => ({ method: 'GET', url: ApiPath.Pairs, headers: { 'x-forwarded-for': client } }) as const;

    const first = await server.inject(from('203.0.113.7'));
    const other = await server.inject(from('203.0.113.8'));
    const again = await server.inject(from('203.0.113.7'));

    expect([first.statusCode, other.statusCode, again.statusCode]).toEqual([200, 200, 429]);
  });

  it('believes no forwarded address from a sender it does not trust', async () => {
    const server = await serverOver({}, { requestsPerMinute: 1 });

    const first = await server.inject({ method: 'GET', url: ApiPath.Pairs, headers: { 'x-forwarded-for': '203.0.113.7' } });
    const renamed = await server.inject({ method: 'GET', url: ApiPath.Pairs, headers: { 'x-forwarded-for': '203.0.113.8' } });

    expect([first.statusCode, renamed.statusCode]).toEqual([200, 429]);
  });
});
