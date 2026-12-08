import { ConfigError, liveGuardWritePorts, Network, type NetworkConfig } from '@fair-fx/sdk';
import { keypairSigner } from '@fair-fx/sdk/node';
import { SECRET_KEY_VARIABLE } from './guard.constants.ts';
import type { CliSigner } from './guard.types.ts';

/**
 * The guard of `endpoints`, changed through the key in `FAIRFX_SECRET_KEY`. Throws a ConfigError on
 * any network but testnet, or when the variable is not set. The key is never printed.
 */
export function cliSigner(env: Readonly<Record<string, string | undefined>>, network: Network, endpoints: NetworkConfig): CliSigner {
  if (network !== Network.Testnet) {
    throw new ConfigError(`transactions are sent on testnet only, not on ${network}`);
  }

  const secret = env[SECRET_KEY_VARIABLE]?.trim();
  if (secret === undefined || secret === '') {
    throw new ConfigError(`${SECRET_KEY_VARIABLE} is not set: policy set signs with the owner's secret key`);
  }

  const { account, signer } = keypairSigner(secret);

  return { account, ports: liveGuardWritePorts(endpoints, signer) };
}
