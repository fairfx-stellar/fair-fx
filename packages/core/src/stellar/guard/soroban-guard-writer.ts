import { Contract, rpc } from '@stellar/stellar-sdk';
import { DEFAULT_TIMEOUT_MS, type GuardWriter, type NetworkConfig, type Signer } from '../../index.ts';
import { sendContractCall } from '../transaction/index.ts';
import { guardKeyArgs } from './guard-key-args.ts';
import { policyToScVal } from './policy-sc-val.ts';
import { withGuardRefusals } from './with-guard-refusals.ts';

export type GuardWriterNetwork = Pick<NetworkConfig, 'rpcUrl' | 'passphrase'>;

/** The `fx_guard` at `guardId` on `network`, changed by transactions the owner signs through `signer`. */
export function sorobanGuardWriter(network: GuardWriterNetwork, guardId: string, signer: Signer): GuardWriter {
  const server = new rpc.Server(network.rpcUrl, { timeout: DEFAULT_TIMEOUT_MS });
  const guard = new Contract(guardId);

  return {
    setPolicy: (key, policy) =>
      withGuardRefusals(guardId, async () => {
        const call = guard.call('set_policy', ...guardKeyArgs(key), policyToScVal(policy));

        return (await sendContractCall(server, network.passphrase, key.owner, call, signer)).transaction;
      }),
  };
}
