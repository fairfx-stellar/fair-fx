import { ConfigError } from '@fair-fx/core';
import { z } from 'zod';
import { apiEnvSchema } from './env.schema.ts';
import type { ApiEnv } from './env.types.ts';

/**
 * The API's settings from `env`, which is `process.env` in a real run. `DATABASE_URL` is required; the
 * network defaults to mainnet, the config folder to the repo's `config/`, the server listens on
 * `127.0.0.1:8080`, and one address gets 120 requests a minute and 10 exports an hour with no proxy
 * trusted. Throws a ConfigError that names the variable and never repeats its value.
 */
export function parseApiEnv(env: Readonly<Record<string, string | undefined>>): ApiEnv {
  const parsed = apiEnvSchema.safeParse(env);
  if (!parsed.success) {
    throw new ConfigError(`api environment: ${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
}
