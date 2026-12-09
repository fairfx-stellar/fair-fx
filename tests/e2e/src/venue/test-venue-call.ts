import type { VenueCallOf } from '@fair-fx/core/stellar';
import { Address, nativeToScVal, type xdr } from '@stellar/stellar-sdk';
import type { VenueAmounts } from './test-venue.types.ts';

/** The call of `swap` on the test venue at `venueId` that moves `amounts`, between the user and the user. */
export function testVenueCall(venueId: string, amounts: VenueAmounts): VenueCallOf {
  const address = (strKey: string): xdr.ScVal => new Address(strKey).toScVal();
  const i128 = (amount: bigint): xdr.ScVal => nativeToScVal(amount, { type: 'i128' });

  return ({ user, key }) => ({
    venue: venueId,
    func: 'swap',
    args: [
      address(user),
      address(user),
      address(key.assetIn),
      address(key.assetOut),
      i128(amounts.take),
      i128(amounts.give),
      i128(amounts.report),
    ],
  });
}
