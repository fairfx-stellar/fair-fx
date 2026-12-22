import type { GuardWriter, Signer } from '../../index.ts';
import { guardKeyArgs } from './guard-key-args.ts';
import { guardSender, type GuardWriterNetwork } from './guard-sender.ts';
import { policyToScVal } from './policy-sc-val.ts';

/** The `fx_guard` at `guardId` on `network`, changed by transactions the owner signs through `signer`. */
export function sorobanGuardWriter(network: GuardWriterNetwork, guardId: string, signer: Signer): GuardWriter {
  const send = guardSender(network, guardId, signer);

  return {
    setPolicy: async (key, policy) =>
      (await send(key.owner, 'set_policy', ...guardKeyArgs(key), policyToScVal(policy))).transaction,
    removePolicy: async (key) => (await send(key.owner, 'remove_policy', ...guardKeyArgs(key))).transaction,
  };
}
