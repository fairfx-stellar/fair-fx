import { Contract, type xdr } from '@stellar/stellar-sdk';
import type { NetworkConfig, SentCall, Signer } from '../../index.ts';
import { sorobanServer } from '../simulation/index.ts';
import { sendContractCall } from '../transaction/index.ts';
import { withGuardRefusals } from './with-guard-refusals.ts';

export type GuardWriterNetwork = Pick<NetworkConfig, 'rpcUrl' | 'passphrase'>;

/** Sends one call of `method` with `args` to the guard, from `source`, and waits until it is applied. */
export type GuardSend = (source: string, method: string, ...args: xdr.ScVal[]) => Promise<SentCall>;

/**
 * Calls of the `fx_guard` at `guardId` on `network`, each signed through `signer` for its source account.
 * A refusal of the guard rejects as a GuardRefusalError.
 */
export function guardSender(network: GuardWriterNetwork, guardId: string, signer: Signer): GuardSend {
  const server = sorobanServer(network);
  const guard = new Contract(guardId);

  return (source, method, ...args) =>
    withGuardRefusals(guardId, () =>
      sendContractCall(server, network.passphrase, source, guard.call(method, ...args), signer),
    );
}
