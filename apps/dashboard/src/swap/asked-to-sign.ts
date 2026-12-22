import { formatDecimalAmount } from '@fair-fx/core';
import { Transaction, TransactionBuilder } from '@stellar/stellar-sdk';
import type { AskedToSign } from './attempt.types.ts';
import { XLM_DECIMALS } from './swap.constants.ts';

const MS_PER_SECOND = 1000;

/**
 * What the transaction `xdr` says about itself. Its hash is the same once it is signed, so a swap can be
 * looked up even when the answer to sending it is lost.
 */
export function askedToSign(xdr: string, passphrase: string): AskedToSign {
  const transaction = TransactionBuilder.fromXDR(xdr, passphrase);
  if (!(transaction instanceof Transaction)) {
    throw new TypeError('a swap is a plain transaction, not a fee bump');
  }

  return {
    hash: Array.from(transaction.hash(), (byte) => byte.toString(16).padStart(2, '0')).join(''),
    until: Number(transaction.timeBounds?.maxTime ?? 0) * MS_PER_SECOND,
    fee: formatDecimalAmount(BigInt(transaction.fee), XLM_DECIMALS),
  };
}
