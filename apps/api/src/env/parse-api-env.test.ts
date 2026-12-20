import { fileURLToPath } from 'node:url';
import { parseApiEnv } from '@fair-fx/api';

const DATABASE_URL = 'postgres://fairfx:s3cret-password@localhost:5433/fairfx';
// The repo's config/ folder, found from this test the same way the API finds it from src/env/.
const REPO_CONFIG_DIR = fileURLToPath(new URL('../../../../config', import.meta.url));

describe('parseApiEnv', () => {
  it('reads the database, the network, the config folder, where to listen, the limits and the proxies', () => {
    const env = parseApiEnv({
      DATABASE_URL,
      FAIRFX_NETWORK: 'testnet',
      FAIRFX_CONFIG_DIR: '/srv/fairfx/config',
      HOST: '0.0.0.0',
      PORT: '3000',
      RATE_LIMIT_PER_MINUTE: '600',
      EXPORT_LIMIT_PER_HOUR: '2',
      EXPORTS_AT_ONCE: '3',
      TRUSTED_PROXIES: '10.0.0.0/8,loopback',
    });

    expect(env).toEqual({
      databaseUrl: DATABASE_URL,
      network: 'testnet',
      configDir: '/srv/fairfx/config',
      host: '0.0.0.0',
      port: 3000,
      limits: { requestsPerMinute: 600, exportsPerHour: 2, exportsAtOnce: 3 },
      trustedProxies: '10.0.0.0/8,loopback',
    });
  });

  it.each([
    { what: 'only the database is set', env: { DATABASE_URL } },
    { what: 'an optional variable is set but blank', env: { DATABASE_URL, FAIRFX_NETWORK: '', HOST: ' ', PORT: '', TRUSTED_PROXIES: ' ' } },
  ])("serves mainnet from the repo's config folder on 127.0.0.1:8080, limited and trusting no proxy, when $what", ({ env }) => {
    expect(parseApiEnv(env)).toEqual({
      databaseUrl: DATABASE_URL,
      network: 'mainnet',
      configDir: REPO_CONFIG_DIR,
      host: '127.0.0.1',
      port: 8080,
      limits: { requestsPerMinute: 120, exportsPerHour: 10, exportsAtOnce: 5 },
      trustedProxies: null,
    });
  });

  it.each([
    { what: 'the database is not set', env: {}, named: 'DATABASE_URL' },
    { what: 'the database is only spaces', env: { DATABASE_URL: '  ' }, named: 'DATABASE_URL' },
    { what: 'the network is not one FairFX knows', env: { DATABASE_URL, FAIRFX_NETWORK: 'futurenet' }, named: 'FAIRFX_NETWORK' },
    { what: 'the port is not a number', env: { DATABASE_URL, PORT: 'http' }, named: 'PORT' },
    { what: 'the port is past the last one', env: { DATABASE_URL, PORT: '65536' }, named: 'PORT' },
    { what: 'the request limit is zero', env: { DATABASE_URL, RATE_LIMIT_PER_MINUTE: '0' }, named: 'RATE_LIMIT_PER_MINUTE' },
    { what: 'the export limit is not a whole number', env: { DATABASE_URL, EXPORT_LIMIT_PER_HOUR: '1.5' }, named: 'EXPORT_LIMIT_PER_HOUR' },
    { what: 'no export may run', env: { DATABASE_URL, EXPORTS_AT_ONCE: '0' }, named: 'EXPORTS_AT_ONCE' },
  ])('refuses, naming the variable and not the password, when $what', ({ env, named }) => {
    const parse = () => parseApiEnv(env);

    expect(parse).toThrow(expect.objectContaining({ name: 'ConfigError', message: expect.stringContaining(named) }));
    expect(parse).not.toThrow(/s3cret/);
  });
});
