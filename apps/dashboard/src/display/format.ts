import { AMOUNT_DIGITS, MINUTES_PER_HOUR, MS_PER_MINUTE, NUMBER_LOCALE, TIME_ZONE } from './display.constants.ts';

const CLOCK = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE });
const DAY_AND_CLOCK = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: TIME_ZONE });

/** A decimal string from the API, grouped and cut to `digits`: "9224.6295181" is "9,224.63". */
export function formatAmount(decimal: string, digits = AMOUNT_DIGITS): string {
  return Number(decimal).toLocaleString(NUMBER_LOCALE, { maximumFractionDigits: digits });
}

/** A time the way every number on the dashboard carries it: "04:21 UTC". */
export function clockTime(iso: string): string {
  return `${CLOCK.format(new Date(iso))} UTC`;
}

/** A time with its day, for a time that may not be today: "21 Dec, 04:21 UTC". */
export function dayAndClock(iso: string): string {
  return `${DAY_AND_CLOCK.format(new Date(iso))} UTC`;
}

/** The day alone, for a tick of a time axis that spans days: "21 Dec". */
export function dayOf(ms: number): string {
  return DAY.format(new Date(ms));
}

/** The hour alone, for a tick of a time axis that spans a day: "08:00". */
export function hourOf(ms: number): string {
  return CLOCK.format(new Date(ms));
}

/** How long before `now` the time `iso` was: "just now", "4 min ago", "2 h ago". */
export function ageWords(iso: string, now: Date): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / MS_PER_MINUTE);
  if (minutes < 1) {
    return 'just now';
  }

  return minutes < MINUTES_PER_HOUR ? `${minutes} min ago` : `${Math.floor(minutes / MINUTES_PER_HOUR)} h ago`;
}
