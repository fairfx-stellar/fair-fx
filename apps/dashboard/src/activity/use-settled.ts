import { useEffect, useRef } from 'react';
import { parseActivity } from './activity-list.ts';
import { keptFor, recordActivity } from './activity-store.ts';
import { type ActivityEntry, ActivityResult, TransactionResult } from './activity.types.ts';
import { readReceived, readTransaction } from './read-transaction.ts';
import { settledEntry } from './settle-entry.ts';

/** Looks up what became of `entry` and corrects it in the list, unless the page that sent it did so meanwhile. */
export async function settle(account: string, entry: ActivityEntry & { readonly hash: string }): Promise<void> {
  const found = await readTransaction(entry.hash);
  const swapped = entry.kind === 'swap' && found === TransactionResult.Applied;
  const received = swapped ? await readReceived(entry.hash, account, entry.output).catch(() => null) : null;
  const settled = settledEntry(entry, found, Date.now(), received);
  const kept = parseActivity(keptFor(account)).find(({ id }) => id === entry.id);
  if (settled !== null && kept?.result === ActivityResult.Sent) {
    recordActivity(account, settled);
  }
}

/** Looks up, once, each entry that was left as sent: the page was closed before the network answered. */
export function useSettled(account: string | null, entries: readonly ActivityEntry[]): void {
  const asked = useRef(new Set<string>());
  useEffect(() => {
    for (const entry of entries) {
      const { hash } = entry;
      if (account !== null && entry.result === ActivityResult.Sent && hash !== undefined && !asked.current.has(entry.id)) {
        asked.current.add(entry.id);
        settle(account, { ...entry, hash }).catch(() => undefined);
      }
    }
  }, [account, entries]);
}
