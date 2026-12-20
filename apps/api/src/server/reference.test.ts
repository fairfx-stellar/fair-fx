import { serverOver } from '@fair-fx/api/testing';
import { ApiPath, ReferencePath, errorResponseSchema } from '@fair-fx/api-schema';

describe('the reference', () => {
  it('GET /v1/docs answers a page that names every endpoint and may load or run nothing', async () => {
    const server = await serverOver();

    const response = await server.inject({ method: 'GET', url: ReferencePath.Page });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toBe('text/html; charset=utf-8');
    expect(response.headers['content-security-policy']).toBe("default-src 'none'; style-src 'unsafe-inline'");
    expect(Object.values(ApiPath).filter((path) => !response.body.includes(`GET ${path}`))).toEqual([]);
  });

  it('shows a request of every endpoint, and the API answers each of them with a 200', async () => {
    const server = await serverOver();
    const page = await server.inject({ method: 'GET', url: ReferencePath.Page });
    const shown = [...page.body.matchAll(/<pre>GET ([^<]+)<\/pre>/g)].map(([, url = '']) => url.replaceAll('&amp;', '&'));

    const answers = await Promise.all(shown.map((url) => server.inject({ method: 'GET', url })));

    expect(shown.map((url) => url.split('?')[0])).toEqual(Object.values(ApiPath));
    expect(answers.map((answer) => answer.statusCode)).toEqual(shown.map(() => 200));
  });

  it('GET /v1/openapi.json describes a GET of every endpoint', async () => {
    const server = await serverOver();

    const response = await server.inject({ method: 'GET', url: ReferencePath.Document });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(response.json()).toMatchObject({ openapi: '3.1.0', info: { title: 'FairFX API', version: 'v1' } });
    expect(Object.keys(response.json<{ paths: object }>().paths)).toEqual(Object.values(ApiPath));
  });

  it('points a request of a path with no endpoint at the page', async () => {
    const server = await serverOver();

    const response = await server.inject({ method: 'GET', url: '/v1/nothing' });

    expect(response.statusCode).toBe(404);
    expect(errorResponseSchema.parse(response.json()).error.message).toContain('GET /v1/docs');
  });
});
