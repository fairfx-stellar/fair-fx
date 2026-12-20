import { once } from 'node:events';
import { createServer, type Server } from 'node:http';
import { connect, type AddressInfo, type Socket } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { ExportsUnderWay } from '@fair-fx/api';

const IDLE_MS = 200;
/** More than the sockets of both ends hold, so a client that reads nothing leaves some of it unsent. */
const LARGE_BODY = Buffer.alloc(32 * 1024 * 1024);

describe('ExportsUnderWay', () => {
  let server: Server;
  let client: Socket;

  /** Starts `server`, and asks it for an export with a client that reads nothing yet. */
  const startExport = async (send: Parameters<typeof createServer>[1]): Promise<void> => {
    server = createServer(send).listen(0, '127.0.0.1');
    await once(server, 'listening');
    client = connect((server.address() as AddressInfo).port, '127.0.0.1').pause();
    client.write('GET / HTTP/1.1\r\nHost: api\r\n\r\n');
  };

  afterEach(() => {
    client.destroy();
    server.close();
  });

  it('cuts an export whose client reads nothing', async () => {
    const exports = new ExportsUnderWay(1, IDLE_MS);
    const cut = Promise.withResolvers<boolean>();
    await startExport((_request, response) => {
      exports.add(response);
      response.once('close', () => cut.resolve(response.writableFinished));
      response.end(LARGE_BODY);
    });

    await expect(cut.promise).resolves.toBe(false);
  });

  it('leaves alone an export that keeps moving for longer than the idle time', async () => {
    const exports = new ExportsUnderWay(1, IDLE_MS);
    const ended = Promise.withResolvers<boolean>();
    await startExport(async (_request, response) => {
      exports.add(response);
      response.once('close', () => ended.resolve(response.writableFinished));
      for (let sent = 0; sent < 8; sent += 1) {
        response.write('line');
        await delay(IDLE_MS / 4);
      }

      response.end();
    });
    client.resume();

    await expect(ended.promise).resolves.toBe(true);
  });
});
