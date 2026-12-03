import { xdr } from '@stellar/stellar-sdk';
import type { Fiat } from '../../index.ts';

/** `fiat` as a SEP-40 asset argument: a fiat currency is the enum variant `Other(Symbol)`. */
export function fiatAsset(fiat: Fiat): xdr.ScVal {
  return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol('Other'), xdr.ScVal.scvSymbol(fiat)]);
}
