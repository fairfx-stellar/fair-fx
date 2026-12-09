import { sorobanServer } from '@fair-fx/core/stellar';
import { rpc } from '@stellar/stellar-sdk';
import { RunError, type E2eRun } from '../run/index.ts';

/** When the ledger that applied transaction `hash` closed, in Unix seconds, as the run's RPC reports it. */
export async function liveTransactionTime(run: E2eRun, hash: string): Promise<number> {
  const transaction = await sorobanServer(run.endpoints).getTransaction(hash);
  if (transaction.status === rpc.Api.GetTransactionStatus.NOT_FOUND) {
    throw new RunError(`transaction ${hash} was not found`);
  }

  return transaction.createdAt;
}
