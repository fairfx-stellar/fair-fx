import { Contract, rpc } from '@stellar/stellar-sdk';
import { DEFAULT_TIMEOUT_MS, type GuardSwapper, type Signer } from '../../index.ts';
import { sendContractCall } from '../transaction/index.ts';
import type { VenueCallOf } from './guard-swap.types.ts';
import { guardedSwapArgs } from './guarded-swap-args.ts';
import type { GuardWriterNetwork } from './soroban-guard-writer.ts';
import { withGuardRefusals } from './with-guard-refusals.ts';

/**
 * `guarded_swap` of the `fx_guard` at `guardId` on `network`, over the venue `venueCallOf` names. The user
 * is the source of the transaction and signs it through `signer`, which covers the guard call, the venue
 * call and the token transfer below it.
 */
export function sorobanGuardSwapper(
  network: GuardWriterNetwork,
  guardId: string,
  signer: Signer,
  venueCallOf: VenueCallOf,
): GuardSwapper {
  const server = new rpc.Server(network.rpcUrl, { timeout: DEFAULT_TIMEOUT_MS });
  const guard = new Contract(guardId);

  return {
    swap: (swap) =>
      withGuardRefusals(guardId, () => {
        const call = guard.call('guarded_swap', ...guardedSwapArgs(swap, venueCallOf(swap)));

        return sendContractCall(server, network.passphrase, swap.user, call, signer);
      }),
  };
}
