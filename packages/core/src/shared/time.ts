import { MILLISECONDS_PER_SECOND } from './time.constants.ts';

/** `date` in whole Unix seconds, rounded down, as the ledger and the contracts count time. */
export function unixSecondsOf(date: Date): bigint {
  return BigInt(Math.floor(date.getTime() / MILLISECONDS_PER_SECOND));
}
