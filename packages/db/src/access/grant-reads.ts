import { escapeIdentifier } from 'pg';
import { inTransaction, type Database } from '../database/index.ts';
import { TABLE_SCHEMA } from './access.constants.ts';

/**
 * Lets `role` read every table, and every table a later migration makes, and write none. Run it as the
 * role that applies the migrations: only the owner of a table can share it. Safe to run again.
 */
export async function grantReads(database: Database, role: string): Promise<void> {
  const grantee = escapeIdentifier(role);
  const schema = escapeIdentifier(TABLE_SCHEMA);

  await inTransaction(database, async (session) => {
    await session.query(`GRANT USAGE ON SCHEMA ${schema} TO ${grantee}`);
    await session.query(`GRANT SELECT ON ALL TABLES IN SCHEMA ${schema} TO ${grantee}`);
    await session.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA ${schema} GRANT SELECT ON TABLES TO ${grantee}`);
  });
}
