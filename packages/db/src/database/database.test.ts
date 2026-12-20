import { openDatabase } from '@fair-fx/db';
import { openMigratedDatabase, openSilentServer } from '@fair-fx/db/testing';

describe('openDatabase', () => {
  it('gives up on a server that accepts the connection and never answers', async () => {
    const server = await openSilentServer();
    const database = openDatabase(server.url, { connectTimeoutMs: 50 });

    const answer = database.query('SELECT 1');

    await expect(answer).rejects.toThrow('Connection terminated due to connection timeout');
    await database.end();
    await server.close();
  });

  it('gives up on a query with no answer, and answers the next one over a new connection', async () => {
    const { url, database: unlimited } = await openMigratedDatabase();
    const database = openDatabase(url, { queryTimeoutMs: 200 });

    const unanswered = database.query('SELECT pg_sleep(30)');

    await expect(unanswered).rejects.toThrow('Query read timeout');
    expect(database.totalCount).toBe(0);
    await expect(database.query('SELECT 1 AS one')).resolves.toMatchObject({ rows: [{ one: 1 }] });
    await database.end();
    await unlimited.end();
  });
});
