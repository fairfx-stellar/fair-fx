import { BASE_FEE, TransactionBuilder, type rpc, type xdr } from '@stellar/stellar-sdk';
import type { Signer } from '../../index.ts';
import { sendAndPoll, type AppliedTransaction } from './send-and-poll.ts';
import { signedCopy } from './signed-copy.ts';

/** What `sendOperation` needs of an RPC node: the source account, and the calls that send and follow. */
export type OperationServer = Pick<rpc.Server, 'getAccount' | 'sendTransaction' | 'pollTransaction'>;

/**
 * Builds one classic operation from `source`, valid until `maxTime` (Unix seconds), has `signer` sign it,
 * then sends it and waits until the network applied it. A classic operation is not simulated: it is sent
 * as built, and only the bytes that were built are accepted back from the signer.
 */
export async function sendOperation(
  server: OperationServer,
  passphrase: string,
  source: string,
  operation: xdr.Operation,
  signer: Signer,
  maxTime: number,
): Promise<{ readonly hash: string; readonly applied: AppliedTransaction }> {
  const account = await server.getAccount(source);
  const built = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: passphrase, timebounds: { minTime: 0, maxTime } })
    .addOperation(operation)
    .build();
  const signed = signedCopy(built, await signer(built.toXDR(), passphrase), passphrase);

  return sendAndPoll(server, signed);
}
