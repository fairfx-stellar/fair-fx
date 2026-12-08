import { Address, type xdr } from '@stellar/stellar-sdk';
import type { GuardKey } from '../../index.ts';

/** The owner, the input asset and the output asset of `key`, as the first three arguments of every guard call. */
export function guardKeyArgs(key: GuardKey): xdr.ScVal[] {
  return [key.owner, key.assetIn, key.assetOut].map((address) => new Address(address).toScVal());
}
