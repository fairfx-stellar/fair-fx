import type { PairsConfig, PinnedAsset } from '../../index.ts';
import { parseOrThrow } from '../../shared/index.ts';
import { sacPinnedAssetSchema, sacPinnedPairsSchema } from './pinned-sac.schema.ts';

/**
 * Throws ConfigError when a pair pins a contract that is not the SAC of its asset's code and issuer on
 * the network of `passphrase`. One venue is asked by contract and another by code and issuer, so a
 * pair that fails this would be quoted as two different assets. The contract ID of a SAC follows
 * from the code, the issuer and the passphrase, so nothing is read from the network.
 */
export function requirePinnedSacs(config: PairsConfig, passphrase: string): void {
  parseOrThrow(sacPinnedPairsSchema(passphrase), { pairs: { [config.network]: config.pairs } });
}

/**
 * Throws ConfigError when `asset` pins a contract that is not the SAC of its code and issuer on the network
 * of `passphrase`: a classic payment trades the code and issuer, and the guard prices the contract.
 */
export function requirePinnedSac(asset: PinnedAsset, passphrase: string): void {
  parseOrThrow(sacPinnedAssetSchema(passphrase), asset);
}
