import { serverOver } from '@fair-fx/api/testing';
import { ApiPath, ReferencePath } from '@fair-fx/api-schema';

const ORIGIN = { origin: 'https://dashboard.example' };
const RATES = { pair: 'USDC/EURC', direction: 'base_to_quote', amount: '100' };

describe('a page on another site', () => {
  it.each([
    { what: 'an answer', url: ApiPath.Pairs, status: 200 },
    { what: 'the OpenAPI document', url: ReferencePath.Document, status: 200 },
    { what: 'a refusal of a wrong parameter', url: `${ApiPath.Rates}?pair=USDC/XLM`, status: 400 },
    { what: 'a path with no endpoint', url: '/v1/venues', status: 404 },
    { what: 'a URL the server cannot decode', url: '/v1/%zz', status: 400 },
  ])('may read $what', async ({ url, status }) => {
    const server = await serverOver();

    const response = await server.inject({ method: 'GET', url, headers: ORIGIN });

    expect(response.statusCode).toBe(status);
    expect(response.headers['access-control-allow-origin']).toBe('*');
  });

  it('may read a 429 and the headers that say when to come back', async () => {
    const server = await serverOver({}, { requestsPerMinute: 1 });

    await server.inject({ method: 'GET', url: ApiPath.Pairs, headers: ORIGIN });
    const refused = await server.inject({ method: 'GET', url: ApiPath.Pairs, headers: ORIGIN });

    expect(refused.statusCode).toBe(429);
    expect(refused.headers['access-control-allow-origin']).toBe('*');
    expect(refused.headers['access-control-expose-headers']).toBe(
      'retry-after, x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-reset',
    );
  });

  it('is told before it asks that it may GET with any header, without reading a run', async () => {
    const latestQuotes = vi.fn();
    const server = await serverOver({ latestQuotes });

    const response = await server.inject({
      method: 'OPTIONS',
      url: `${ApiPath.Rates}?${new URLSearchParams(RATES)}`,
      headers: { ...ORIGIN, 'access-control-request-method': 'GET', 'access-control-request-headers': 'x-client' },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers).toMatchObject({
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, HEAD',
      'access-control-allow-headers': 'x-client',
      'access-control-max-age': '86400',
    });
    expect(latestQuotes).not.toHaveBeenCalled();
  });

  it('counts a preflight against the limit of its address', async () => {
    const server = await serverOver({}, { requestsPerMinute: 1 });

    await server.inject({ method: 'OPTIONS', url: ApiPath.Pairs, headers: ORIGIN });
    const next = await server.inject({ method: 'GET', url: ApiPath.Pairs, headers: ORIGIN });

    expect(next.statusCode).toBe(429);
  });
});
