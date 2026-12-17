import { SET_STATEMENT_TIMEOUT_SQL, STATEMENT_TIMEOUT_MS } from './database.constants.ts';
import type { Database, DatabaseSession } from './database.types.ts';

/**
 * Runs `work` in one transaction: committed when it resolves, rolled back when it rejects. The server
 * cancels a statement of `work` that takes longer than `statementTimeoutMs`, and `work` rejects.
 *
 * A connection that breaks on the way rejects with the error of the statement it broke, and does not go
 * back to the pool.
 */
export async function inTransaction<Result>(
  database: Database,
  work: (session: DatabaseSession) => Promise<Result>,
  statementTimeoutMs = STATEMENT_TIMEOUT_MS,
): Promise<Result> {
  const session = await database.connect();
  let connectionError: Error | undefined;
  const keepConnectionError = (error: Error) => {
    connectionError ??= error;
  };

  // The pool listens only while the connection is idle in it. Without a listener here, a connection that
  // breaks during the transaction stops the process.
  session.on('error', keepConnectionError);

  try {
    await session.query('BEGIN');
    await session.query(SET_STATEMENT_TIMEOUT_SQL, [String(statementTimeoutMs)]);
    const result = await work(session);
    await session.query('COMMIT');

    return result;
  } catch (error) {
    // A rollback fails when the connection is gone, and the server has then rolled back by itself. Why
    // the transaction failed is `error`, so that is what the caller gets.
    await session.query('ROLLBACK').catch(keepConnectionError);
    throw error;
  } finally {
    session.off('error', keepConnectionError);
    session.release(connectionError);
  }
}
