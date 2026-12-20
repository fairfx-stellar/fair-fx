import process, { stderr } from 'node:process';
import { errorMessageWithCause } from '@fair-fx/core';
import { loadConfig } from '@fair-fx/core/node';
import { openDatabase } from '@fair-fx/db';
import { parseApiEnv } from './env/index.ts';
import { apiPlan } from './plan/index.ts';
import { livePorts, QUERY_TIMEOUT_MS } from './ports/index.ts';
import { buildServer } from './server/index.ts';

// Serves until it is told to stop. A server that cannot start says why on standard error and exits with 1.
try {
  const env = parseApiEnv(process.env);
  const config = await loadConfig(env.configDir, env.network);
  const database = openDatabase(env.databaseUrl, { queryTimeoutMs: QUERY_TIMEOUT_MS });
  const server = await buildServer(livePorts(database), apiPlan(config), env.limits, {
    logger: true,
    trustProxy: env.trustedProxies ?? false,
  });

  // Without a listener, a connection of the pool that breaks while idle stops the process.
  database.on('error', (error) => server.log.error({ event: 'database_error', reason: errorMessageWithCause(error) }));
  server.addHook('onClose', () => database.end());
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => void server.close());
  }

  await server.listen({ host: env.host, port: env.port });
} catch (error) {
  stderr.write(`${JSON.stringify({ event: 'api_failed', reason: errorMessageWithCause(error) })}\n`);
  process.exitCode = 1;
}
