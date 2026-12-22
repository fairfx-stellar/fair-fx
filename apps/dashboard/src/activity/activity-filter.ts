import { type ActivityEntry, ActivityResult } from './activity.types.ts';

/** The parts of the list a person can look at. */
export enum ActivityFilter {
  All = 'all',
  Swapped = 'swapped',
  /** The swaps that did not happen, whoever stopped them. */
  Stopped = 'stopped',
  Limits = 'limits',
}

export const FILTER_WORDS: Record<ActivityFilter, string> = {
  [ActivityFilter.All]: 'All',
  [ActivityFilter.Swapped]: 'Swapped',
  [ActivityFilter.Stopped]: 'Stopped',
  [ActivityFilter.Limits]: 'Limits',
};

/** What the page says when a filter leaves nothing. */
export const NOTHING_WORDS: Record<ActivityFilter, string> = {
  [ActivityFilter.All]: 'Nothing here yet',
  [ActivityFilter.Swapped]: 'No swap went through yet',
  [ActivityFilter.Stopped]: 'No swap was stopped',
  [ActivityFilter.Limits]: 'No limit was set or removed',
};

export function isShown(entry: ActivityEntry, filter: ActivityFilter): boolean {
  switch (filter) {
    case ActivityFilter.All:
      return true;
    case ActivityFilter.Limits:
      return entry.kind === 'limit';
    case ActivityFilter.Swapped:
      return entry.result === ActivityResult.Swapped;
    case ActivityFilter.Stopped:
      return entry.kind === 'swap' && entry.result !== ActivityResult.Swapped && entry.result !== ActivityResult.Sent;
  }
}
