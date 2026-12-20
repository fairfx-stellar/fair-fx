import { Pool } from 'pg';
import { CONNECT_TIMEOUT_MS } from './database.constants.ts';
import type { Database, DatabaseTimeouts } from './database.types.ts';

/**
 * Opens a pool on the database at `databaseUrl`. No connection is made until the first query, and one
 * that is not ready within `connectTimeoutMs` rejects the query that asked for it.
 *
 * With `queryTimeoutMs`, a query with no answer by then rejects and its connection leaves the pool. The
 * limit is kept here, not by the server, so it also holds when the server has gone silent.
 *
 * The caller listens for the pool's `error` event: without a listener, a connection that breaks while
 * idle stops the process. The caller also ends the pool.
 */
export function openDatabase(databaseUrl: string, timeouts: DatabaseTimeouts = {}): Database {
  const { connectTimeoutMs = CONNECT_TIMEOUT_MS, queryTimeoutMs } = timeouts;

  return new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: connectTimeoutMs,
    ...(queryTimeoutMs !== undefined && { query_timeout: queryTimeoutMs }),
  });
}
