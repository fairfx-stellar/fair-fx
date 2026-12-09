import { Keypair, TransactionBuilder } from '@stellar/stellar-sdk';
import type { Signer } from '../../index.ts';
import { SignerError } from './signer.error.ts';

/** A signer that holds one key, and the account it signs for. */
export interface KeypairSigner {
  readonly account: string;
  readonly signer: Signer;
}

/**
 * A signer for the secret key `secret` (`S...`), for the CLI and scripts. An app passes its wallet's
 * signer instead. Throws a SignerError that does not repeat the key when it does not parse.
 */
export function keypairSigner(secret: string): KeypairSigner {
  let keypair: Keypair;
  try {
    keypair = Keypair.fromSecret(secret);
  } catch {
    // The parse error is dropped on purpose: neither its message nor a cause may carry the key.
    throw new SignerError('the secret key is not a Stellar secret key (S...)');
  }

  return {
    account: keypair.publicKey(),
    signer: (transactionXdr, networkPassphrase) => {
      const transaction = TransactionBuilder.fromXDR(transactionXdr, networkPassphrase);
      transaction.sign(keypair);

      return Promise.resolve(transaction.toXDR());
    },
  };
}
