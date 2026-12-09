import { ConfigError, Network, type Signer } from '@fair-fx/sdk';
import { keypairSigner } from '@fair-fx/sdk/node';
import { SECRET_KEY_VARIABLE } from './guard.constants.ts';
import type { CliSigner } from './guard.types.ts';

/**
 * The ports `portsOf` builds over the key in `FAIRFX_SECRET_KEY`, and the account of that key. Throws a
 * ConfigError on any network but testnet, or when the variable is not set. The key is never printed.
 */
export function cliSigner<Ports>(
  env: Readonly<Record<string, string | undefined>>,
  network: Network,
  portsOf: (signer: Signer) => Ports,
): CliSigner<Ports> {
  if (network !== Network.Testnet) {
    throw new ConfigError(`transactions are sent on testnet only, not on ${network}`);
  }

  const secret = env[SECRET_KEY_VARIABLE]?.trim();
  if (secret === undefined || secret === '') {
    throw new ConfigError(`${SECRET_KEY_VARIABLE} is not set: policy set and swap sign with its secret key`);
  }

  const { account, signer } = keypairSigner(secret);

  return { account, ports: portsOf(signer) };
}
