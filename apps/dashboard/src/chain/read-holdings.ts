import type { AccountHoldings } from './account.types.ts';
import { holdingsOf } from './holdings.ts';
import { TESTNET } from './testnet.ts';

const NOT_FOUND = 404;
const ANSWER_WITHIN_MS = 10_000;

/** What `account` holds on Testnet now, asked of Horizon. Throws when it does not answer. */
export async function readHoldings(account: string): Promise<AccountHoldings> {
  const response = await fetch(`${TESTNET.horizonUrl}/accounts/${account}`, { cache: 'no-store', signal: AbortSignal.timeout(ANSWER_WITHIN_MS) });
  if (response.status === NOT_FOUND) {
    return { funded: false, amounts: {} };
  }

  if (!response.ok) {
    throw new Error(`Horizon answered ${response.status} for the account`);
  }

  return holdingsOf(await response.json());
}
