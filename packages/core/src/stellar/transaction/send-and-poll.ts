import { rpc, type Transaction } from '@stellar/stellar-sdk';
import { POLL_ATTEMPTS } from './transaction.constants.ts';
import { TransactionError } from './transaction.error.ts';

/** The two RPC calls that send a transaction and follow it. */
export type TransactionSubmitter = Pick<rpc.Server, 'sendTransaction' | 'pollTransaction'>;

/** A transaction the network applied: it succeeded or failed, and the fee was paid either way. */
export type AppliedTransaction = rpc.Api.GetSuccessfulTransactionResponse | rpc.Api.GetFailedTransactionResponse;

/**
 * Sends `signed` and waits until the network applied it. Throws a TransactionError, with the hash, when the
 * network does not accept it or it is not seen in time.
 */
export async function sendAndPoll(
  server: TransactionSubmitter,
  signed: Transaction,
): Promise<{ readonly hash: string; readonly applied: AppliedTransaction }> {
  const sent = await server.sendTransaction(signed);
  if (sent.status !== 'PENDING' && sent.status !== 'DUPLICATE') {
    throw new TransactionError(`the network did not accept transaction ${sent.hash}: ${sent.status}`);
  }

  const applied = await server.pollTransaction(sent.hash, { attempts: POLL_ATTEMPTS });
  if (applied.status === rpc.Api.GetTransactionStatus.NOT_FOUND) {
    throw new TransactionError(`transaction ${sent.hash} was not seen within ${POLL_ATTEMPTS} s; look it up before sending again`);
  }

  return { hash: sent.hash, applied };
}
