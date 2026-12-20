import type { Socket } from 'node:net';
import { endlessPages, pagesFailingAfter, serverOver } from '@fair-fx/api/testing';
import { ApiPath, errorResponseSchema } from '@fair-fx/api-schema';
import { EXPORT_CSV_HEADER, type ExportRow } from '@fair-fx/db/reads';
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

  it('is refused with 503 while as many as the limit are under way, and answered once one ends', async () => {
    const exportPages = () => endlessPages([buildExportRow()], () => undefined);
    server = await serverOver({ exportPages }, { exportsAtOnce: 1 });
    const origin = await server.listen(LISTEN);
    const leaving = new AbortController();

    await fetch(`${origin}${EXPORT_URL}`, { signal: leaving.signal });
    const refused = await fetch(`${origin}${EXPORT_URL}`);
    const elsewhere = await fetch(`${origin}${ApiPath.Pairs}`);
    leaving.abort();

    expect([refused.status, elsewhere.status]).toEqual([503, 200]);
    expect(errorResponseSchema.parse(await refused.json()).error.code).toBe('busy');
    await vi.waitFor(async () => expect((await fetch(`${origin}${EXPORT_URL}`)).status).toBe(200));
  });

  it('leaves its place to the next when its first read fails', async () => {
    const exportPages = vi.fn(() => pagesFailingAfter<ExportRow[]>(new Error('connection refused')));
    server = await serverOver({ exportPages }, { exportsAtOnce: 1 });

    const first = await server.inject(EXPORT_URL);
    const second = await server.inject(EXPORT_URL);

    expect([first.statusCode, second.statusCode]).toEqual([500, 500]);
  });

  it('has its connection watched for a minute without a byte moved', async () => {
    const sockets: Socket[] = [];
    server = await serverOver({ exportPages: () => endlessPages([buildExportRow()], () => undefined) });
    server.server.on('connection', (socket) => sockets.push(socket));
    const origin = await server.listen(LISTEN);

    await fetch(`${origin}${EXPORT_URL}`);

    expect(sockets.map((socket) => socket.timeout)).toEqual([60_000]);
  });

  it('is cut when the server stops, which does not wait for the client', async () => {
    const closed = Promise.withResolvers<string>();
    server = await serverOver({ exportPages: () => endlessPages([buildExportRow()], () => closed.resolve('closed')) });
    const origin = await server.listen(LISTEN);
    const response = await fetch(`${origin}${EXPORT_URL}`);

    await server.close();

    await expect(closed.promise).resolves.toBe('closed');
    await expect(response.text()).rejects.toThrow();
  });
});
