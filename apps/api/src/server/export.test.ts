import { getFrom, pagesFailingAfter, serverOver } from '@fair-fx/api/testing';
import { ApiPath, errorResponseSchema } from '@fair-fx/api-schema';
import { EXPORT_CSV_HEADER, exportCsvLines } from '@fair-fx/db/reads';
import { buildExportRow, pagesOf } from '@fair-fx/db/testing';

const EXPORT = { pair: 'USDC/EURC', from: '2026-11-26', to: '2026-11-27' };

describe('GET /v1/export.csv', () => {
  it('answers with the header line, then every page of the range, as CSV', async () => {
    const firstPage = [buildExportRow(), buildExportRow({ venue: 'aquarius', reason: 'no answer, gave up' })];
    const secondPage = [buildExportRow({ venue: 'soroswap' })];
    const exportPages = vi.fn(() => pagesOf(firstPage, secondPage));
    const server = await serverOver({ exportPages });

    const response = await server.inject({ method: 'GET', url: ApiPath.Export, query: EXPORT });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(response.body).toBe(EXPORT_CSV_HEADER + exportCsvLines(firstPage) + exportCsvLines(secondPage));
    expect(exportPages).toHaveBeenCalledWith({
      pair: 'USDC/EURC',
      referenceSource: 'reflector_fx',
      referenceSymbol: 'EUR',
      from: new Date('2026-11-26T00:00:00.000Z'),
      to: new Date('2026-11-27T00:00:00.000Z'),
    });
  });

  it('answers with the header line alone for a range with no run', async () => {
    const server = await serverOver({ exportPages: () => pagesOf() });

    const response = await server.inject({ method: 'GET', url: ApiPath.Export, query: EXPORT });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe(EXPORT_CSV_HEADER);
  });

  it.each([
    { what: 'no pair', query: { from: EXPORT.from, to: EXPORT.to }, says: 'pair' },
    { what: 'a pair it does not serve', query: { ...EXPORT, pair: 'USDC/XLM' }, says: 'expected one of USDC/EURC, got USDC/XLM' },
    { what: 'no end', query: { pair: EXPORT.pair, from: EXPORT.from }, says: 'to' },
    { what: 'a time that is not ISO 8601', query: { ...EXPORT, from: 'last week' }, says: 'from' },
    { what: 'a range that ends before it starts', query: { ...EXPORT, to: '2026-11-25' }, says: 'from must be before to' },
    { what: 'a range of 31 days and a second', query: { ...EXPORT, to: '2026-12-27T00:00:01Z' }, says: 'at most 31 days apart' },
    { what: 'a parameter it does not know', query: { ...EXPORT, direction: 'base_to_quote' }, says: 'direction' },
  ])('answers 400 as JSON and reads nothing for $what', async ({ query, says }) => {
    const exportPages = vi.fn();

    const { status, body } = await getFrom({ exportPages }, ApiPath.Export, query);

    expect(status).toBe(400);
    expect(errorResponseSchema.parse(body).error).toEqual({ code: 'bad_request', message: expect.stringContaining(says) });
    expect(exportPages).not.toHaveBeenCalled();
  });

  it('exports a range of exactly 31 days', async () => {
    const server = await serverOver();

    const response = await server.inject({ method: 'GET', url: ApiPath.Export, query: { ...EXPORT, to: '2026-12-27' } });

    expect(response.statusCode).toBe(200);
  });

  it('answers 500 as JSON, not a file with only a header, when the first read fails', async () => {
    const failure = new Error('password authentication failed for user "fairfx"');

    const { status, body } = await getFrom({ exportPages: () => pagesFailingAfter(failure) }, ApiPath.Export, EXPORT);

    expect(status).toBe(500);
    expect(errorResponseSchema.parse(body).error.code).toBe('internal');
  });

  it('answers 404 to a HEAD, without reading the export to learn its headers', async () => {
    const exportPages = vi.fn();
    const server = await serverOver({ exportPages });

    const response = await server.inject({ method: 'HEAD', url: ApiPath.Export, query: EXPORT });

    expect(response.statusCode).toBe(404);
    expect(exportPages).not.toHaveBeenCalled();
  });
});
