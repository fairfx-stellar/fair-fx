import { keypairSigner, type KeypairSigner } from '@fair-fx/core/stellar';
import { Keypair } from '@stellar/stellar-sdk';
import { FRIENDBOT_URL } from './run.constants.ts';
import { RunError } from './run.error.ts';

/** A new account, funded by friendbot. Its key lives only in this process. */
export async function newFundedAccount(): Promise<KeypairSigner> {
  const keypair = Keypair.random();
  const url = new URL(FRIENDBOT_URL);
  url.searchParams.set('addr', keypair.publicKey());

  const response = await fetch(url);
  if (!response.ok) {
    throw new RunError(`friendbot did not fund ${keypair.publicKey()}: HTTP ${response.status}`);
  }

  return keypairSigner(keypair.secret());
}
