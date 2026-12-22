import { parseActivity, withEntry } from './activity-list.ts';
import type { ActivityEntry } from './activity.types.ts';

const CHANGED = 'fairfx.activity';

export function keyOf(account: string): string {
  return `${CHANGED}.${account}`;
}

/** What is kept for `account`, unread, so that an unchanged list is the same value. */
export function keptFor(account: string | null): string | null {
  return account === null ? null : window.localStorage.getItem(keyOf(account));
}

/** Keeps `entry` for `account` in this browser. One with the same id is replaced, as when a sent swap lands. */
export function recordActivity(account: string, entry: ActivityEntry): void {
  window.localStorage.setItem(keyOf(account), JSON.stringify(withEntry(parseActivity(keptFor(account)), entry)));
  window.dispatchEvent(new Event(CHANGED));
}

/** Calls `listener` when a list changes, here or in another tab. Returns how to stop. */
export function onActivity(listener: () => void): () => void {
  window.addEventListener(CHANGED, listener);
  window.addEventListener('storage', listener);

  return () => {
    window.removeEventListener(CHANGED, listener);
    window.removeEventListener('storage', listener);
  };
}
