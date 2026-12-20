import type { Network } from '@fair-fx/core';
import type { ApiLimits } from '../limit/index.ts';

/** The settings the API takes from its environment. */
export interface ApiEnv {
  /** Never logged: it holds the database password. */
  readonly databaseUrl: string;
  readonly network: Network;
  /** The folder with `networks.json` and `pairs.json`. */
  readonly configDir: string;
  /** The address the server listens on. */
  readonly host: string;
  readonly port: number;
  readonly limits: ApiLimits;
  /**
   * The addresses of the proxies in front of the API, as the server's `trustProxy` reads them: IPs or
   * CIDR ranges with commas between, like `10.0.0.0/8,loopback`. A connection from one of them is
   * counted as the client its `X-Forwarded-For` names. `null` trusts none: the client is whoever
   * opened the connection, so behind a proxy every client shares the proxy's count.
   */
  readonly trustedProxies: string | null;
}
