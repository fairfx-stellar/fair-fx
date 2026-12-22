import { type ActivityEntry, ActivityResult, TransactionResult } from './activity.types.ts';
import { horizonEffectsSchema } from './transaction.schema.ts';

/** After this time a transaction that nobody knows will not be applied any more: it holds for a minute at most. */
export const LOST_AFTER_MS = 300_000;
const PAID_TO = 'account_credited';

/** How much of `code` a transaction paid to `account`, from Horizon's list of what it did, or `null`. */
export function receivedIn(effects: unknown, account: string, code: string): string | null {
  const answer = horizonEffectsSchema.safeParse(effects);
  const paid = answer.success ? answer.data._embedded.records.filter((effect) => effect.type === PAID_TO && effect.account === account && effect.asset_code === code) : [];

  // Two payments of one token are not one swap, so nothing is said of them.
  return paid.length === 1 ? (paid[0].amount ?? null) : null;
}

/**
 * An entry that was left as sent, once the network said what became of its transaction. `null` while it is
 * still not known. `received` is what a swap paid, where that could be read.
 */
export function settledEntry(entry: ActivityEntry, found: TransactionResult, now: number, received: string | null = null): ActivityEntry | null {
  if (found === TransactionResult.Unseen) {
    return now - Date.parse(entry.at) > LOST_AFTER_MS ? { ...entry, result: ActivityResult.Failed, hash: undefined } : null;
  }

  if (found === TransactionResult.Failed) {
    return { ...entry, result: ActivityResult.Failed };
  }

  if (entry.kind === 'swap') {
    return { ...entry, result: ActivityResult.Swapped, ...(received === null ? {} : { received }) };
  }

  return { ...entry, result: entry.limitBps === undefined ? ActivityResult.LimitRemoved : ActivityResult.LimitSet };
}
