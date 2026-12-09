import { ConfigError } from '@fair-fx/sdk';

/** The owner a policy is set for: the account of the key, which `--owner`, when given, has to name. */
export function signingOwner(owner: string | undefined, account: string): string {
  if (owner !== undefined && owner !== account) {
    throw new ConfigError(`FAIRFX_SECRET_KEY is the key of ${account}, not of --owner ${owner}`);
  }

  return account;
}
