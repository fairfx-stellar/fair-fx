import { AMOUNT_DIGITS, MINUTES_PER_HOUR, MS_PER_MINUTE, NUMBER_LOCALE, TIME_ZONE } from './display.constants.ts';

const CLOCK = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE });
const DAY_AND_CLOCK = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

const WEEK_DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', timeZone: TIME_ZONE });
const LONG_DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: TIME_ZONE });
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: TIME_ZONE });

/** A decimal string from the API, grouped and cut to `digits`: "9224.6295181" is "9,224.63". */
export function formatAmount(decimal: string, digits = AMOUNT_DIGITS): string {
  return Number(decimal).toLocaleString(NUMBER_LOCALE, { maximumFractionDigits: digits });
}

/** An amount paid or received, always with cents, so a column lines up: "9352" is "9,352.00". */
export function formatPaid(decimal: string): string {
  return Number(decimal).toLocaleString(NUMBER_LOCALE, { minimumFractionDigits: AMOUNT_DIGITS, maximumFractionDigits: AMOUNT_DIGITS });
}

/** What reached a wallet, cut to cents and never rounded up: "9331.2284" is "9,331.22". */
export function formatReceived(decimal: string): string {
  return Number(decimal).toLocaleString(NUMBER_LOCALE, { minimumFractionDigits: AMOUNT_DIGITS, maximumFractionDigits: AMOUNT_DIGITS, roundingMode: 'trunc' });
}

/** A time the way every number on the dashboard carries it: "04:21 UTC". */
export function clockTime(iso: string): string {
  return `${CLOCK.format(new Date(iso))} UTC`;
}

/** A time with its day, for a time that may not be today: "Mon, 21 Dec, 04:21 UTC". */
export function dayAndClock(iso: string): string {
  return `${DAY_AND_CLOCK.format(new Date(iso))} UTC`;
}

/** The day alone, for a tick of a time axis that spans days: "21 Dec". */
export function dayOf(ms: number): string {
  return DAY.format(new Date(ms));
}

/** The day of a week, for a tick of a chart of seven days: "Tue 15". */
export function weekDayOf(ms: number): string {
  return WEEK_DAY.format(new Date(ms)).replace(',', '');
}

/** The days a range covers: "15 to 22 December", "22 November to 22 December". */
export function rangeWords(fromMs: number, toMs: number): string {
  const [from = '', to = ''] = [fromMs, toMs].map((ms) => LONG_DAY.format(new Date(ms)));
  const [day = '', month = ''] = from.split(' ');

  return `${to.endsWith(month) ? day : from} to ${to}`;
}

/** The hour alone, for a tick of a time axis that spans a day: "08:00". */
export function hourOf(ms: number): string {
  return CLOCK.format(new Date(ms));
}

/** A count with its word: "1 minute", "2 minutes". */
export function countWords(count: number, word: string): string {
  return `${count.toLocaleString(NUMBER_LOCALE)} ${word}${count === 1 ? '' : 's'}`;
}

/** How long before `now` the time `iso` was: "just now", "4 minutes ago", "2 hours ago". */
export function ageWords(iso: string, now: Date): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / MS_PER_MINUTE);
  if (minutes < 1) {
    return 'just now';
  }

  return `${minutes < MINUTES_PER_HOUR ? countWords(minutes, 'minute') : countWords(Math.floor(minutes / MINUTES_PER_HOUR), 'hour')} ago`;
}
