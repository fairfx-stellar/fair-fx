import type { Pool, PoolClient } from 'pg';

/** A pool of connections to the FairFX database. */
export type Database = Pool;

/** How long to wait for the database, in milliseconds. */
export interface DatabaseTimeouts {
  /** For a new connection, the TLS and login exchange included. 10 seconds when left out. */
  readonly connectTimeoutMs?: number;
  /** For the answer to one query, the wait for a lock included. No limit when left out. */
  readonly queryTimeoutMs?: number;
}

/** One connection taken from the pool, for statements that must run in the same session. */
export type DatabaseSession = PoolClient;
