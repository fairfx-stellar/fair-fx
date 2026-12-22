import { ApiPath } from '@fair-fx/api-schema';
import { DAY_MS, EXPORT_DAYS } from './api.constants.ts';
import { apiUrl } from './read-api.ts';

/** A day in the form the export takes: midnight UTC, "2026-12-20". */
export function dayParam(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Where the CSV of every stored quote of `pair` downloads from: the 31 days before today, the most one
 * export takes. Whole days in UTC, so a file asked twice in a day is the same file.
 */
export function exportHref(pair: string, now: Date): string {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return apiUrl(ApiPath.Export, { pair, from: dayParam(today - EXPORT_DAYS * DAY_MS), to: dayParam(today) }).toString();
}
