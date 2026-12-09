import { unixSecondsOf, VenueId, type NetworkConfig, type Signer } from '@fair-fx/core';
import { sorobanGuardContract, sorobanGuardSwapper, stellarPathPayer } from '@fair-fx/core/stellar';
import { sdexAdapter, soroswapSwapCall } from '@fair-fx/venues';
import { deployedGuard } from '../guard/index.ts';
import { RequestError } from '../request/index.ts';
import type { SwapPorts } from './swap.types.ts';

/**
 * The `fx_guard` of the network of `endpoints`, with `guarded_swap` over Soroswap (Mode A) and SDEX path
 * payments (Mode B), each signed through `signer`. Soroswap is the one Mode A venue so far. Throws a
 * RequestError on a network with no guard deployed.
 */
export function liveSwapPorts(endpoints: NetworkConfig, signer: Signer): SwapPorts {
  const guardId = deployedGuard(endpoints);

  return {
    guard: sorobanGuardContract(endpoints, guardId),
    swapperFor: (venue) => {
      if (venue !== VenueId.Soroswap) {
        throw new RequestError(`swap through ${venue} is not supported yet, only through ${VenueId.Soroswap} and ${VenueId.Sdex}`);
      }

      return sorobanGuardSwapper(endpoints, guardId, signer, (swap) =>
        soroswapSwapCall(endpoints.soroswapRouter, swap, unixSecondsOf(new Date())),
      );
    },
    pathQuoter: sdexAdapter(endpoints),
    pathPayer: stellarPathPayer(endpoints, signer),
  };
}
