import { sendContractCall, sorobanServer, type KeypairSigner } from '@fair-fx/core/stellar';
import { Address, hash, Operation, type xdr } from '@stellar/stellar-sdk';
import { randomBytes } from 'node:crypto';
import { CONTRACT_SALT_BYTES } from './run.constants.ts';
import { RunError } from './run.error.ts';
import type { RunNetwork } from './run.types.ts';

/**
 * Deploys a new instance of the code of `sourceId` from `deployer`, its constructor called with
 * `constructorArgs`, and resolves to its contract ID. The code is already on the network, so nothing is
 * uploaded.
 */
export async function deployContractCopy(
  network: RunNetwork,
  deployer: KeypairSigner,
  sourceId: string,
  constructorArgs: xdr.ScVal[] = [],
): Promise<string> {
  const { endpoints } = network;
  const server = sorobanServer(endpoints);
  const wasm = await server.getContractWasmByContractId(sourceId);
  const operation = Operation.createCustomContract({
    address: new Address(deployer.account),
    wasmHash: hash(Buffer.from(wasm)),
    salt: randomBytes(CONTRACT_SALT_BYTES),
    constructorArgs,
  });

  const { returned } = await sendContractCall(server, endpoints.passphrase, deployer.account, operation, deployer.signer);
  if (typeof returned !== 'string') {
    throw new RunError(`deploying a copy of ${sourceId} returned no contract ID`);
  }

  return returned;
}
