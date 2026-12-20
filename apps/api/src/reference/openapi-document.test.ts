import { fieldRows, openApiDocument } from '@fair-fx/api';
import { buildApiLimits, buildApiPlan } from '@fair-fx/api/testing';
import { ApiPath } from '@fair-fx/api-schema';

describe('openApiDocument', () => {
  it('says what every parameter and every field of every answer means', () => {
    const { paths } = openApiDocument(buildApiPlan(), buildApiLimits());

    const unexplained = Object.entries(paths).flatMap(([path, { get }]) => [
      ...get.parameters.filter(({ description }) => description === '').map(({ name }) => `${path}?${name}`),
      ...fieldRows(get.responses['200']?.content['application/json']?.schema ?? {})
        .filter(({ description }) => description === '')
        .map(({ name }) => `${path} ${name}`),
    ]);

    expect(unexplained).toEqual([]);
  });

  it('lists the pairs and the sizes of the plan as the only values of pair and amount', () => {
    const { paths } = openApiDocument(buildApiPlan({ ladder: [5n, 10n] }), buildApiLimits());

    const values = Object.fromEntries(
      (paths[ApiPath.Rates]?.get.parameters ?? []).map(({ name, schema }) => [name, schema.enum]),
    );

    expect(values).toEqual({ pair: ['USDC/EURC'], direction: ['base_to_quote', 'quote_to_base'], amount: ['5', '10'] });
  });

  it('says the network, the pairs, the sizes and the limits of the API it describes', () => {
    const limits = buildApiLimits({ requestsPerMinute: 7, exportsPerHour: 3, exportsAtOnce: 2 });

    const { info } = openApiDocument(buildApiPlan({ ladder: [5n, 10n] }), limits);

    expect(info.description).toContain('This API serves mainnet: `USDC/EURC`, at 5, 10 whole units of the input token.');
    expect(info.description).toContain('One address gets 7 requests a minute over every path, and 3 an hour to `/v1/export.csv`');
    expect(info.description).toContain('At most 2 exports are under way at once, whoever asked for them. One more answers 503 `busy`.');
  });

  it('lists for each endpoint the statuses it answers: 400 when it takes parameters, 503 when it reads the latest run or is the export', () => {
    const { paths } = openApiDocument(buildApiPlan(), buildApiLimits());

    const statuses = Object.fromEntries(Object.entries(paths).map(([path, { get }]) => [path, Object.keys(get.responses)]));

    expect(statuses).toEqual({
      [ApiPath.Pairs]: ['200', '429', '500'],
      [ApiPath.Rates]: ['200', '400', '429', '500', '503'],
      [ApiPath.SafeSize]: ['200', '400', '429', '500', '503'],
      [ApiPath.History]: ['200', '400', '429', '500'],
      [ApiPath.Health]: ['200', '429', '500', '503'],
      [ApiPath.Export]: ['200', '400', '429', '500', '503'],
    });
  });

  it('leaves every object of an answer open, so a field added later breaks no client that checks answers', () => {
    const document = JSON.stringify(openApiDocument(buildApiPlan(), buildApiLimits()));

    expect(document).not.toContain('additionalProperties');
  });

  it('names every operation once and asks for no login', () => {
    const { paths, security } = openApiDocument(buildApiPlan(), buildApiLimits());

    const names = Object.values(paths).map(({ get }) => get.operationId);

    expect(names).toEqual(['getPairs', 'getRates', 'getSafeSize', 'getHistory', 'getHealth', 'getExport']);
    expect(security).toEqual([]);
  });

  it('describes the export as CSV and every error as the one error body', () => {
    const { paths, components } = openApiDocument(buildApiPlan(), buildApiLimits());
    const responses = paths[ApiPath.Export]?.get.responses ?? {};

    expect(responses['200']?.content).toEqual({ 'text/csv': { schema: { type: 'string' } } });
    expect(responses['503']?.description).toMatch(/^`busy`: /);
    expect(responses['400']).toEqual({
      description: '`bad_request`: A query parameter is missing, unknown or has a value the endpoint does not take.',
      content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
    });
    expect(fieldRows(components.schemas['Error'] ?? {}).map(({ name }) => name)).toEqual(['error', 'error.code', 'error.message']);
  });
});
