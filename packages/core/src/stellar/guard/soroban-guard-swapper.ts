import type { GuardSwapper, Signer } from '../../index.ts';
import type { VenueCallOf } from './guard-swap.types.ts';
import { guardSender, type GuardWriterNetwork } from './guard-sender.ts';
import { guardedSwapArgs } from './guarded-swap-args.ts';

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
  const send = guardSender(network, guardId, signer);

  return {
    swap: async (swap) => send(swap.user, 'guarded_swap', ...guardedSwapArgs(swap, venueCallOf(swap))),
  };
}
