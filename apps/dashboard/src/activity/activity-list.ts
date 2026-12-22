import type { ActivityEntry } from './activity.types.ts';
import { activitySchema } from './activity.schema.ts';

/** The most entries kept for one account. The oldest go first. */
export const MOST_KEPT = 200;

/** The entries in what the browser kept. Nothing when it cannot be read. */
export function parseActivity(kept: string | null): readonly ActivityEntry[] {
  try {
    return activitySchema.parse(JSON.parse(kept ?? '[]'));
  } catch {
    return [];
  }
}

/** The list with `entry` in it, newest first. An entry with the same id is replaced where it stands. */
export function withEntry(entries: readonly ActivityEntry[], entry: ActivityEntry): readonly ActivityEntry[] {
  return entries.some(({ id }) => id === entry.id) ? entries.map((known) => (known.id === entry.id ? entry : known)) : [entry, ...entries].slice(0, MOST_KEPT);
}
