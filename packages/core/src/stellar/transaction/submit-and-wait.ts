import { rpc, scValToNative, type Transaction } from '@stellar/stellar-sdk';
import type { SentCall } from '../../index.ts';
import { contractFailureOf } from '../simulation/index.ts';
import { POLL_ATTEMPTS } from './transaction.constants.ts';
import { TransactionError } from './transaction.error.ts';

/** The two RPC calls that send a transaction and follow it. */
export type TransactionSubmitter = Pick<rpc.Server, 'sendTransaction' | 'pollTransaction'>;

/**
 * Sends `signed`, waits until the network applied it, and gives what its contract call returned. Throws a
 * TransactionError, with the hash, otherwise. One the network applied and failed carries the ledger and the
 * contract error, read from the diagnostic events the RPC node sends with it, when it sends them.
 */
export async function submitAndWait(server: TransactionSubmitter, signed: Transaction): Promise<SentCall> {
  const sent = await server.sendTransaction(signed);
  if (sent.status !== 'PENDING' && sent.status !== 'DUPLICATE') {
    throw new TransactionError(`the network did not accept transaction ${sent.hash}: ${sent.status}`);
  }

  const result = await server.pollTransaction(sent.hash, { attempts: POLL_ATTEMPTS });
  if (result.status === rpc.Api.GetTransactionStatus.SUCCESS) {
    const returned = result.returnValue === undefined ? undefined : scValToNative(result.returnValue);

    return { transaction: { hash: sent.hash, ledger: result.ledger }, returned };
  }

  if (result.status === rpc.Api.GetTransactionStatus.FAILED) {
    const failure = contractFailureOf(result.diagnosticEventsXdr ?? []);
    const reason = failure === null ? 'the RPC node gave no contract error' : `contract ${failure.contract} raised error ${failure.code}`;

    throw new TransactionError(`transaction ${sent.hash} failed in ledger ${result.ledger}: ${reason}`, {
      failure,
      sent: { hash: sent.hash, ledger: result.ledger },
    });
  }

  throw new TransactionError(`transaction ${sent.hash} was not seen within ${POLL_ATTEMPTS} s; look it up before sending again`);
}
