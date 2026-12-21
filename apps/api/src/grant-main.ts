import process, { stderr, stdout } from 'node:process';
import { errorMessageWithCause } from '@fair-fx/core';
import { grantReads, openDatabase } from '@fair-fx/db';
import { parseApiEnv } from './env/index.ts';

// Lets the login the API uses read the tables, and write none: `node apps/api/dist/grant-main.js <login>`,
// with DATABASE_URL set to the login that applies the migrations, which owns the tables. Says what it did
// on standard output. A failure says why on standard error and exits with 1.
try {
  const [role] = process.argv.slice(2);
  if (role === undefined || role === '') {
    throw new Error('Name the login to grant reads to: grant-main.js <login>');
  }

  const database = openDatabase(parseApiEnv(process.env).databaseUrl);
  try {
    await grantReads(database, role);
  } finally {
    await database.end();
  }

  stdout.write(`${JSON.stringify({ event: 'reads_granted', role })}\n`);
} catch (error) {
  stderr.write(`${JSON.stringify({ event: 'grant_failed', reason: errorMessageWithCause(error) })}\n`);
  process.exitCode = 1;
}
