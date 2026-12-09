import { Asset, Operation, type xdr } from '@stellar/stellar-sdk';
import { formatDecimalAmount, type PathAsset, type PathPayment, type PinnedAsset } from '../../index.ts';
import { CLASSIC_AMOUNT_DECIMALS } from './payment.constants.ts';

/** `payment` as a `path_payment_strict_send` operation that pays the user back. Amounts are written exactly, never rounded. */
export function pathPaymentOperation(payment: PathPayment): xdr.Operation {
  return Operation.pathPaymentStrictSend({
    sendAsset: classicAsset(payment.send),
    sendAmount: classicAmount(payment.sendAmount, payment.send),
    destination: payment.user,
    destAsset: classicAsset(payment.receive),
    destMin: classicAmount(payment.destMin, payment.receive),
    path: payment.path.map(classicAsset),
  });
}

/** `asset` as the SDK's classic asset. */
export function classicAsset(asset: PathAsset | PinnedAsset): Asset {
  return asset === 'native' ? Asset.native() : new Asset(asset.code, asset.issuer);
}

/** `amount`, in the smallest unit of `asset`, as a classic operation writes it. Throws a RangeError for a token that is not a classic asset's 7 decimals. */
export function classicAmount(amount: bigint, asset: PinnedAsset): string {
  if (asset.decimals !== CLASSIC_AMOUNT_DECIMALS) {
    throw new RangeError(`${asset.code} has ${asset.decimals} decimals, a classic payment takes ${CLASSIC_AMOUNT_DECIMALS}`);
  }

  return formatDecimalAmount(amount, CLASSIC_AMOUNT_DECIMALS);
}
