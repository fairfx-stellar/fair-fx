import { blankAsUnset, Network } from '@fair-fx/core';
import { z } from 'zod';
import {
  DEFAULT_CONFIG_DIR,
  DEFAULT_EXPORTS_AT_ONCE,
  DEFAULT_EXPORTS_PER_HOUR,
  DEFAULT_HOST,
  DEFAULT_PORT,
  DEFAULT_REQUESTS_PER_MINUTE,
  LARGEST_PORT,
} from './env.constants.ts';
import type { ApiEnv } from './env.types.ts';

export const apiEnvSchema: z.ZodType<ApiEnv> = z
  .object({
    DATABASE_URL: blankAsUnset(z.string()),
    FAIRFX_NETWORK: blankAsUnset(z.enum(Network).default(Network.Mainnet)),
    FAIRFX_CONFIG_DIR: blankAsUnset(z.string().default(DEFAULT_CONFIG_DIR)),
    HOST: blankAsUnset(z.string().default(DEFAULT_HOST)),
    PORT: blankAsUnset(z.coerce.number().int().min(1).max(LARGEST_PORT).default(DEFAULT_PORT)),
    RATE_LIMIT_PER_MINUTE: blankAsUnset(z.coerce.number().int().min(1).default(DEFAULT_REQUESTS_PER_MINUTE)),
    EXPORT_LIMIT_PER_HOUR: blankAsUnset(z.coerce.number().int().min(1).default(DEFAULT_EXPORTS_PER_HOUR)),
    EXPORTS_AT_ONCE: blankAsUnset(z.coerce.number().int().min(1).default(DEFAULT_EXPORTS_AT_ONCE)),
    TRUSTED_PROXIES: blankAsUnset(z.string().optional()),
  })
  .transform((env) => ({
    databaseUrl: env.DATABASE_URL,
    network: env.FAIRFX_NETWORK,
    configDir: env.FAIRFX_CONFIG_DIR,
    host: env.HOST,
    port: env.PORT,
    limits: {
      requestsPerMinute: env.RATE_LIMIT_PER_MINUTE,
      exportsPerHour: env.EXPORT_LIMIT_PER_HOUR,
      exportsAtOnce: env.EXPORTS_AT_ONCE,
    },
    trustedProxies: env.TRUSTED_PROXIES ?? null,
  }));
