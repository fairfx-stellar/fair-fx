import { DEFAULT_MARKET_HOURS } from '@fair-fx/core';
import { SECONDS_PER_DAY, SECONDS_PER_HOUR, WEEK_DAYS } from './display.constants.ts';

/** When the FX market opens again, in the words of a notice: "Sunday at 22:00 UTC". */
export function reopeningWords(end = DEFAULT_MARKET_HOURS.closedWindow?.end ?? 0): string {
  const hours = Math.floor((end % SECONDS_PER_DAY) / SECONDS_PER_HOUR);

  return `${WEEK_DAYS[Math.floor(end / SECONDS_PER_DAY)]} at ${String(hours).padStart(2, '0')}:00 UTC`;
}
