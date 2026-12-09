import { Transaction, TransactionBuilder } from '@stellar/stellar-sdk';
import { isSameBytes } from '../../shared/index.ts';
import { SignerError } from './signer.error.ts';

/**
 * `signedXdr` as a transaction, once it is `prepared` with at least one signature. A signer that
 * changed anything, the fee, an operation or the time bounds, gives another hash and is refused, so
 * only the bytes that were simulated are sent.
 */
export function signedCopy(prepared: Transaction, signedXdr: string, passphrase: string): Transaction {
  const signed = TransactionBuilder.fromXDR(signedXdr, passphrase);
  if (!(signed instanceof Transaction) || !isSameBytes(signed.hash(), prepared.hash())) {
    throw new SignerError('the signer returned another transaction than the one it was given');
  }

  if (signed.signatures.length === 0) {
    throw new SignerError('the signer returned the transaction unsigned');
  }

  return signed;
}
