import process, { stderr, stdout } from 'node:process';
import { errorMessageWithCause } from '@fair-fx/core';
import { readEnv } from '@fair-fx/core/node';
import { ensureReadOnlyLogin, openDatabase } from '@fair-fx/db';
import { parseApiEnv } from './env/index.ts';

// Makes the login the API reads through, or sets its password again, and lets it read the tables and
// change nothing: `node apps/api/dist/grant-main.js`, with DATABASE_URL set to the login that applies the
// migrations, which owns the tables, and API_DATABASE_URL to the URL the API connects with. Says what it
// did on standard output. A failure says why on standard error and exits with 1: a login that can do more
// than read is one.
try {
  const apiUrl = readEnv('API_DATABASE_URL');
  if (apiUrl === undefined) {
    throw new Error('Set API_DATABASE_URL to the URL the API connects with');
  }

  const { username, password } = new URL(apiUrl);
  const login = { name: decodeURIComponent(username), password: decodeURIComponent(password) };
  const database = openDatabase(parseApiEnv(process.env).databaseUrl);
  try {
    await ensureReadOnlyLogin(database, login);
  } finally {
    await database.end();
  }

  stdout.write(`${JSON.stringify({ event: 'read_only_login', login: login.name })}\n`);
} catch (error) {
  stderr.write(`${JSON.stringify({ event: 'grant_failed', reason: errorMessageWithCause(error) })}\n`);
  process.exitCode = 1;
}
