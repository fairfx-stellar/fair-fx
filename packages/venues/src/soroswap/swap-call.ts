import type { GuardSwap } from '@fair-fx/core';
import type { VenueCall } from '@fair-fx/core/stellar';
import { Address, nativeToScVal, xdr } from '@stellar/stellar-sdk';
import { ROUTER_DEADLINE_SECONDS, ROUTER_MIN_OUT_UNDER_GUARD, SWAP_EXACT_TOKENS } from './soroswap.constants.ts';

/**
 * The router call `guarded_swap` makes for `swap` on the direct pair: `amountIn` of the input token, paid
 * by the user and paid out to the user, valid until `nowSeconds` plus the router deadline.
 */
export function soroswapSwapCall(router: string, swap: GuardSwap, nowSeconds: bigint): VenueCall {
  const { assetIn, assetOut } = swap.key;
  const i128 = (amount: bigint): xdr.ScVal => nativeToScVal(amount, { type: 'i128' });

  return {
    venue: router,
    func: SWAP_EXACT_TOKENS,
    args: [
      i128(swap.amountIn),
      i128(ROUTER_MIN_OUT_UNDER_GUARD),
      xdr.ScVal.scvVec([assetIn, assetOut].map((token) => new Address(token).toScVal())),
      new Address(swap.user).toScVal(),
      nativeToScVal(nowSeconds + ROUTER_DEADLINE_SECONDS, { type: 'u64' }),
    ],
  };
}
