import { rpc, scValToNative, type Transaction } from '@stellar/stellar-sdk';
import type { SentCall } from '../../index.ts';
import { contractFailureOf } from '../simulation/index.ts';
import { sendAndPoll, type TransactionSubmitter } from './send-and-poll.ts';
import { TransactionError } from './transaction.error.ts';

/**
 * Sends `signed`, waits until the network applied it, and gives what its contract call returned. Throws a
 * TransactionError, with the hash, otherwise. One the network applied and failed carries the ledger and the
 * contract error, read from the diagnostic events the RPC node sends with it, when it sends them.
 */
export async function submitAndWait(server: TransactionSubmitter, signed: Transaction): Promise<SentCall> {
  const { hash, applied } = await sendAndPoll(server, signed);
  if (applied.status === rpc.Api.GetTransactionStatus.SUCCESS) {
    const returned = applied.returnValue === undefined ? undefined : scValToNative(applied.returnValue);

    return { transaction: { hash, ledger: applied.ledger }, returned };
  }

  const failure = contractFailureOf(applied.diagnosticEventsXdr ?? []);
  const reason = failure === null ? 'the RPC node gave no contract error' : `contract ${failure.contract} raised error ${failure.code}`;

  throw new TransactionError(`transaction ${hash} failed in ledger ${applied.ledger}: ${reason}`, {
    failure,
    sent: { hash, ledger: applied.ledger },
  });
}
