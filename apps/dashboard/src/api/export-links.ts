import { ApiPath } from '@fair-fx/api-schema';
import { DAY_MS } from './api.constants.ts';
import { apiUrl } from './read-api.ts';

/** A download of the stored quotes: its words and its address on the API. */
export interface ExportLink {
  readonly label: string;
  readonly href: string;
}

/** A day in the form the export takes: midnight UTC, "2026-12-20". */
export function dayParam(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * The CSV of `pair` for yesterday and for the 7 days before today, in UTC: whole days, so a file
 * asked twice in a day is the same file.
 */
export function exportLinks(pair: string, now: Date): ExportLink[] {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
  const link = (label: string, days: number) => ({
    label,
    href: apiUrl(ApiPath.Export, { pair, from: dayParam(today - days * DAY_MS), to: dayParam(today) }).toString(),
  });

  return [link(`Yesterday, ${dayParam(today - DAY_MS)}`, 1), link('The last 7 days', 7)];
}
