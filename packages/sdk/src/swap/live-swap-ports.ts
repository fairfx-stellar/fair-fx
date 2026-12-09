import { unixSecondsOf, VenueId, type NetworkConfig, type Signer } from '@fair-fx/core';
import { sorobanGuardContract, sorobanGuardSwapper } from '@fair-fx/core/stellar';
import { soroswapSwapCall } from '@fair-fx/venues';
import { deployedGuard } from '../guard/index.ts';
import { RequestError } from '../request/index.ts';
import type { SwapPorts } from './swap.types.ts';

/**
 * The `fx_guard` of the network of `endpoints`, with `guarded_swap` signed through `signer`. Soroswap is the
 * one venue it swaps through so far. Throws a RequestError on a network with no guard deployed.
 */
export function liveSwapPorts(endpoints: NetworkConfig, signer: Signer): SwapPorts {
  const guardId = deployedGuard(endpoints);

  return {
    guard: sorobanGuardContract(endpoints, guardId),
    swapperFor: (venue) => {
      if (venue !== VenueId.Soroswap) {
        throw new RequestError(`swap through ${venue} is not supported yet, only through ${VenueId.Soroswap}`);
      }

      return sorobanGuardSwapper(endpoints, guardId, signer, (swap) =>
        soroswapSwapCall(endpoints.soroswapRouter, swap, unixSecondsOf(new Date())),
      );
    },
  };
}
