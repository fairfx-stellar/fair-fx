import { SECONDS_PER_WEEK, UNIX_EPOCH_SECONDS_AFTER_MONDAY } from './market.constants.ts';

/** Seconds since Monday 00:00 UTC of the week `nowSeconds` (Unix seconds) falls in, as a closed window counts them. */
export function secondOfWeek(nowSeconds: number): number {
  return (nowSeconds + UNIX_EPOCH_SECONDS_AFTER_MONDAY) % SECONDS_PER_WEEK;
}
