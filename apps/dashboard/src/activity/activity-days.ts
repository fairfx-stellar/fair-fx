import { dayOf, hourOf } from '../display/index.ts';
import type { ActivityEntry } from './activity.types.ts';

const DAY_MS = 86_400_000;
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const DAY_OF_YEAR = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The entries of one day, with the name of the day. */
export interface ActivityDay {
  readonly day: string;
  readonly entries: readonly ActivityEntry[];
}

/** The number of the day `ms` is in, in UTC. */
export function dayNumber(ms: number): number {
  return Math.floor(ms / DAY_MS);
}

/** "Today", "Yesterday", "20 December", and with its year when that is another one. */
export function dayName(ms: number, now: number): string {
  const ago = dayNumber(now) - dayNumber(ms);
  if (ago === 0 || ago === 1) {
    return ago === 0 ? 'Today' : 'Yesterday';
  }

  return (new Date(ms).getUTCFullYear() === new Date(now).getUTCFullYear() ? DAY : DAY_OF_YEAR).format(ms);
}

/** The entries by the day they were made on, both newest first. */
export function byDay(entries: readonly ActivityEntry[], now: number): readonly ActivityDay[] {
  const days = Map.groupBy(newestFirst(entries), (entry) => dayName(Date.parse(entry.at), now));

  return Array.from(days, ([day, own]) => ({ day, entries: own }));
}

export function newestFirst(entries: readonly ActivityEntry[]): readonly ActivityEntry[] {
  return entries.toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

/** When an entry was made: "22 Dec, 03:53". */
export function whenWords({ at }: ActivityEntry): string {
  return `${dayOf(Date.parse(at))}, ${timeWords({ at })}`;
}

/** The time alone: "03:53". */
export function timeWords({ at }: Pick<ActivityEntry, 'at'>): string {
  return hourOf(Date.parse(at));
}
