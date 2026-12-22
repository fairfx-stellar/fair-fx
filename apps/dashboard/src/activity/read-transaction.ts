import { TESTNET } from '../chain/index.ts';
import { TransactionResult } from './activity.types.ts';
import { horizonTransactionSchema } from './transaction.schema.ts';
import { receivedIn } from './settle-entry.ts';

const NOT_FOUND = 404;
const ANSWER_WITHIN_MS = 10_000;

/** What Testnet's Horizon says at `path`, or `null` when it does not know it. Throws when it does not answer. */
export async function askHorizon(path: string): Promise<unknown> {
  const response = await fetch(`${TESTNET.horizonUrl}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(ANSWER_WITHIN_MS) });
  if (response.status === NOT_FOUND) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Horizon answered ${response.status} for ${path}`);
  }

  return response.json();
}

/** What became of the transaction `hash`. Throws when Horizon does not answer. */
export async function readTransaction(hash: string): Promise<TransactionResult> {
  const answer = await askHorizon(`/transactions/${hash}`);
  if (answer === null) {
    return TransactionResult.Unseen;
  }

  return horizonTransactionSchema.parse(answer).successful ? TransactionResult.Applied : TransactionResult.Failed;
}

/** How much of `code` the transaction `hash` paid to `account`, or `null`. */
export async function readReceived(hash: string, account: string, code: string): Promise<string | null> {
  return receivedIn(await askHorizon(`/transactions/${hash}/effects?limit=200`), account, code);
}
