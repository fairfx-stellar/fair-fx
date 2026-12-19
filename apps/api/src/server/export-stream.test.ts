import { endlessPages, pagesFailingAfter, serverOver } from '@fair-fx/api/testing';
import { ApiPath } from '@fair-fx/api-schema';
import { EXPORT_CSV_HEADER } from '@fair-fx/db/reads';
import { buildExportRow } from '@fair-fx/db/testing';
import type { FastifyInstance } from 'fastify';

const EXPORT_URL = `${ApiPath.Export}?${new URLSearchParams({ pair: 'USDC/EURC', from: '2026-11-26', to: '2026-11-27' })}`;
const LISTEN = { host: '127.0.0.1', port: 0 };

// Over a real connection: what a client sees of a stream that ends early cannot be seen in memory.
describe('an export on its way to the client', () => {
  let server: FastifyInstance;

  afterEach(() => server.close());

  it('is cut short, and the cause logged, when a read fails after the first page', async () => {
    const logged: string[] = [];
    const logger = { level: 'warn', stream: { write: (line: string) => logged.push(line) } };
    const exportPages = () => pagesFailingAfter(new Error('connection terminated unexpectedly'), [buildExportRow()]);
    server = await serverOver({ exportPages }, {}, { logger });
    const origin = await server.listen(LISTEN);

    const response = await fetch(`${origin}${EXPORT_URL}`);

    expect(response.status).toBe(200);
    await expect(response.text()).rejects.toThrow();
    expect(logged.join('')).toContain('connection terminated unexpectedly');
  });

  it('stops reading the database when the client leaves', async () => {
    const closed = Promise.withResolvers<string>();
    const exportPages = () => endlessPages([buildExportRow()], () => closed.resolve('closed'));
    server = await serverOver({ exportPages });
    const origin = await server.listen(LISTEN);
    const leaving = new AbortController();

    const response = await fetch(`${origin}${EXPORT_URL}`, { signal: leaving.signal });
    const firstBytes = await response.body?.getReader().read();
    leaving.abort();

    expect(new TextDecoder().decode(firstBytes?.value)).toContain(EXPORT_CSV_HEADER);
    await expect(closed.promise).resolves.toBe('closed');
  });
});
