import { MILLISECONDS_PER_SECOND } from './time.constants.ts';

/** `unixSeconds` as an ISO 8601 time, the form a `TIMESTAMPTZ` column is written in. */
export function isoTime(unixSeconds: number): string {
  return new Date(unixSeconds * MILLISECONDS_PER_SECOND).toISOString();
}
