import { sendContractCall, sorobanServer, type KeypairSigner } from '@fair-fx/core/stellar';
import { Address, hash, Operation } from '@stellar/stellar-sdk';
import { randomBytes } from 'node:crypto';
import { CONTRACT_SALT_BYTES } from './run.constants.ts';
import { RunError } from './run.error.ts';
import type { RunNetwork } from './run.types.ts';

/**
 * Deploys a new instance of the test venue's code from `deployer` and resolves to its contract ID. It
 * behaves as the listed venue does, but no policy lists it. The code is already on the network, so
 * nothing is uploaded.
 */
export async function deployVenueCopy(network: RunNetwork, deployer: KeypairSigner): Promise<string> {
  const { endpoints } = network;
  const server = sorobanServer(endpoints);
  const wasm = await server.getContractWasmByContractId(network.venueId);
  const operation = Operation.createCustomContract({
    address: new Address(deployer.account),
    wasmHash: hash(Buffer.from(wasm)),
    salt: randomBytes(CONTRACT_SALT_BYTES),
  });

  const { returned } = await sendContractCall(server, endpoints.passphrase, deployer.account, operation, deployer.signer);
  if (typeof returned !== 'string') {
    throw new RunError('deploying a copy of the test venue returned no contract ID');
  }

  return returned;
}
