import { randomUUID } from 'node:crypto';
import { grantReads, openDatabase, type Database } from '@fair-fx/db';
import { openMigratedDatabase, type TestDatabase } from '@fair-fx/db/testing';

const PASSWORD = 'reader-password';

describe('grantReads', () => {
  let testDatabase: TestDatabase;
  let role: string;
  let reader: Database;

  beforeEach(async () => {
    testDatabase = await openMigratedDatabase();
    role = `reader_${randomUUID().replaceAll('-', '')}`;
    await testDatabase.database.query(`CREATE ROLE ${role} LOGIN PASSWORD '${PASSWORD}'`);
    const url = new URL(testDatabase.url);
    url.username = role;
    url.password = PASSWORD;
    reader = openDatabase(url.toString());
  });

  afterEach(async () => {
    await reader.end();
    await testDatabase.database.query(`DROP OWNED BY ${role}`);
    await testDatabase.database.query(`DROP ROLE ${role}`);
    await testDatabase.database.end();
  });

  it('lets the role read every table', async () => {
    await grantReads(testDatabase.database, role);

    const runs = await reader.query('SELECT count(*) AS runs FROM run');

    expect(runs.rows).toEqual([{ runs: '0' }]);
  });

  it('lets the role write nothing', async () => {
    await grantReads(testDatabase.database, role);

    await expect(reader.query('DELETE FROM quote_sample')).rejects.toThrow('permission denied for table quote_sample');
  });

  it('lets the role read a table made after it, and can run again', async () => {
    await grantReads(testDatabase.database, role);
    await testDatabase.database.query('CREATE TABLE later (id INT)');
    await grantReads(testDatabase.database, role);

    const rows = await reader.query('SELECT id FROM later');

    expect(rows.rows).toEqual([]);
  });

  it('lets a role read nothing before it', async () => {
    await expect(reader.query('SELECT 1 FROM run')).rejects.toThrow('permission denied for table run');
  });
});
