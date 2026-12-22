import { shortShortfall } from '../display/index.ts';

/** A point of the chart in the words of every page: "0.32% more", or that it has none. */
export function readoutWords(value: number | null): string {
  return value === null ? 'No quote' : shortShortfall(-Math.round(value));
}
