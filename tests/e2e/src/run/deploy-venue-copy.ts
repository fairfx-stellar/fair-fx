import type { KeypairSigner } from '@fair-fx/core/stellar';
import { deployContractCopy } from './deploy-contract-copy.ts';
import type { RunNetwork } from './run.types.ts';

/**
 * Deploys a new instance of the test venue's code from `deployer` and resolves to its contract ID. It
 * behaves as the listed venue does, but no policy lists it.
 */
export function deployVenueCopy(network: RunNetwork, deployer: KeypairSigner): Promise<string> {
  return deployContractCopy(network, deployer, network.venueId);
}
