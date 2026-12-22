import { useMemo, useSyncExternalStore } from 'react';
import { parseActivity } from './activity-list.ts';
import { keptFor, onActivity } from './activity-store.ts';
import type { ActivityEntry } from './activity.types.ts';

/** The swaps and limits this browser did for `account`, newest first. */
export function useActivity(account: string | null): readonly ActivityEntry[] {
  const kept = useSyncExternalStore(onActivity, () => keptFor(account), () => null);

  return useMemo(() => parseActivity(kept), [kept]);
}
