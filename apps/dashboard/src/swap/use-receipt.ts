import { type AccountHoldings, readHoldings } from '../chain/index.ts';
import { readSent, type SentFacts } from './read-sent.ts';
import { usePolled } from './use-polled.ts';

/** Horizon tells of a ledger a moment after the network closed it. */
const TRIES = 5;
const BETWEEN_MS = 1500;

/** What the network keeps of a swap that was applied, and the account after it. */
export interface Receipt {
  readonly sent: SentFacts;
  readonly holdings: AccountHoldings;
}

/** The transaction `hash` once Horizon has it, then the balances: read before, they would be the old ones. */
export async function readReceipt(hash: string, account: string): Promise<Receipt> {
  for (let left = TRIES; left > 0; left -= 1) {
    const sent = await readSent(hash);
    if (sent !== null) {
      return { sent, holdings: await readHoldings(account) };
    }

    await new Promise((resolve) => setTimeout(resolve, BETWEEN_MS));
  }

  throw new Error(`Horizon does not know ${hash} yet`);
}

/** The receipt of a sent swap, asked until it is there. `null` before, and when nothing was applied. */
export function useReceipt(hash: string | null, account: string): Receipt | null {
  return usePolled(hash, () => readReceipt(hash ?? '', account), null).value;
}
