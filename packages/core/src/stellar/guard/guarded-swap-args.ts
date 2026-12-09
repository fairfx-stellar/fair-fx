import { Address, nativeToScVal, xdr } from '@stellar/stellar-sdk';
import type { GuardSwap } from '../../index.ts';
import type { VenueCall } from './guard-swap.types.ts';

/**
 * The arguments of `guarded_swap`: owner, user, recipient, asset in, asset out, amount in, venue, function,
 * arguments. The user is the recipient, since the routers pay out to the account that paid in.
 */
export function guardedSwapArgs(swap: GuardSwap, call: VenueCall): xdr.ScVal[] {
  const { key, user } = swap;
  const addresses = [key.owner, user, user, key.assetIn, key.assetOut].map((address) => new Address(address).toScVal());

  return [
    ...addresses,
    nativeToScVal(swap.amountIn, { type: 'i128' }),
    new Address(call.venue).toScVal(),
    xdr.ScVal.scvSymbol(call.func),
    xdr.ScVal.scvVec([...call.args]),
  ];
}
