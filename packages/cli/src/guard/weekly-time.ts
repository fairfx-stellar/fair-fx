import { SECONDS_PER_DAY, SECONDS_PER_HOUR, SECONDS_PER_MINUTE, WEEKDAYS } from './guard.constants.ts';

/** `secondOfWeek`, counted from Monday 00:00 UTC, as a weekday and a time: `424800` is `Fri 22:00`. */
export function weeklyTime(secondOfWeek: number): string {
  const day = WEEKDAYS[Math.floor(secondOfWeek / SECONDS_PER_DAY)] ?? `day ${Math.floor(secondOfWeek / SECONDS_PER_DAY)}`;
  const hours = Math.floor((secondOfWeek % SECONDS_PER_DAY) / SECONDS_PER_HOUR);
  const minutes = Math.floor((secondOfWeek % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);

  return `${day} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
