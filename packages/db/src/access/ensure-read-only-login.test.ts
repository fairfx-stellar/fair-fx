import { randomUUID } from 'node:crypto';
import { ensureReadOnlyLogin, ExtraRightsError, openDatabase, type Login } from '@fair-fx/db';
import { openMigratedDatabase, type TestDatabase } from '@fair-fx/db/testing';

describe('ensureReadOnlyLogin', () => {
  let testDatabase: TestDatabase;
  let login: Login;

  /** The first row `sql` returns when run as `as`. */
  const queryAs = async (as: Login, sql: string): Promise<unknown> => {
    const url = new URL(testDatabase.url);
    url.username = as.name;
    url.password = as.password;
    const reader = openDatabase(url.toString());
    try {
      return (await reader.query(sql)).rows[0];
    } finally {
      await reader.end();
    }
  };

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
    login = { name: `reader_${randomUUID().replaceAll('-', '')}`, password: "it's-a-password" };
  });

  afterEach(async () => {
    await testDatabase.database.query(`DROP OWNED BY ${login.name}`).catch(() => undefined);
    await testDatabase.database.query(`DROP ROLE IF EXISTS ${login.name}`);
    await testDatabase.database.end();
  });

  it('creates a login that reads every table and changes none', async () => {
    await ensureReadOnlyLogin(testDatabase.database, login);

    expect(await queryAs(login, 'SELECT count(*) AS runs FROM run')).toEqual({ runs: '0' });
    await expect(queryAs(login, 'DELETE FROM run')).rejects.toThrow('permission denied for table run');
    await expect(queryAs(login, 'CREATE TABLE mine (id INT)')).rejects.toThrow('permission denied for schema public');
  });

  it('sets the password again for a login that exists', async () => {
    await ensureReadOnlyLogin(testDatabase.database, login);
    const changed = { ...login, password: 'another-password' };

    await ensureReadOnlyLogin(testDatabase.database, changed);

    expect(await queryAs(changed, 'SELECT 1 AS one')).toEqual({ one: 1 });
    await expect(queryAs(login, 'SELECT 1')).rejects.toThrow('password authentication failed');
  });

  it.each([
    { what: 'a member of a role that may write', setUp: (name: string) => `GRANT pg_write_all_data TO ${name}`, says: 'member of pg_write_all_data' },
    { what: 'allowed to create databases', setUp: (name: string) => `ALTER ROLE ${name} CREATEDB`, says: 'creates databases' },
  ])('refuses a login that is $what, and grants it nothing', async ({ setUp, says }) => {
    await testDatabase.database.query(`CREATE ROLE ${login.name} LOGIN`);
    await testDatabase.database.query(setUp(login.name));

    const made = ensureReadOnlyLogin(testDatabase.database, login);

    await expect(made).rejects.toThrow(ExtraRightsError);
    await expect(made).rejects.toThrow(says);
    const granted = await testDatabase.database.query("SELECT has_table_privilege($1, 'run', 'SELECT') AS reads", [login.name]);
    expect(granted.rows).toEqual([{ reads: false }]);
  });
});
