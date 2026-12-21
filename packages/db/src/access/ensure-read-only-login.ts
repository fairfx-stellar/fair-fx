import { escapeIdentifier, escapeLiteral } from 'pg';
import { inTransaction, type Database } from '../database/index.ts';
import { ExtraRightsError } from './access.error.ts';
import type { Login } from './access.types.ts';
import { extraRights } from './extra-rights.ts';
import { grantReads } from './grant-reads.ts';

/**
 * Makes `login` a login that reads every table and can change nothing, with `password`: created when it
 * is missing, its password set again when it exists. Run it as the role that applies the migrations,
 * which owns the tables. Safe to run again.
 *
 * Throws an ExtraRightsError, and keeps nothing it did, when the login can still do more than read: a
 * login made by a cloud console can be a member of an administrator role, which no grant takes back.
 */
export async function ensureReadOnlyLogin(database: Database, login: Login): Promise<void> {
  const role = escapeIdentifier(login.name);
  const password = escapeLiteral(login.password);

  await inTransaction(database, async (session) => {
    const existing = await session.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [login.name]);
    await session.query(
      existing.rowCount === 0
        ? `CREATE ROLE ${role} LOGIN NOCREATEDB NOCREATEROLE PASSWORD ${password}`
        : `ALTER ROLE ${role} LOGIN PASSWORD ${password}`,
    );

    const extra = await extraRights(session, login.name);
    if (extra.length > 0) {
      throw new ExtraRightsError(`The login ${login.name} can do more than read: ${extra.join(', ')}`);
    }
  });
  await grantReads(database, login.name);
}
