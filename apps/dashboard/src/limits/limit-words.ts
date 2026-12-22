import { type ClosedHours, ClosedHoursKind, type WeeklyWindow } from '@fair-fx/core';
import { countWords, percentOf } from '../display/index.ts';
import { groupedText, minutesText } from './numbers.ts';

/** A Monday, the day a week of the FX market starts on. */
const MONDAY_MS = Date.UTC(1970, 0, 5);
const MS_PER_SECOND = 1000;
const WEEK_MOMENT = new Intl.DateTimeFormat('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

/** A moment of the week: "Friday 21:00". */
export function weekMoment(second: number): string {
  return WEEK_MOMENT.format(new Date(MONDAY_MS + second * MS_PER_SECOND)).replace(',', '');
}

/** The hours the FX market is closed: "Friday 21:00 to Sunday 22:00 UTC". */
export function windowWords({ start, end }: WeeklyWindow): string {
  return `${weekMoment(start)} to ${weekMoment(end)} UTC`;
}

/** "25,000 USDC". */
export function mostWords(most: string, token: string): string {
  return `${groupedText(most)} ${token}`;
}

/** "15 minutes". */
export function ageWordsOf(seconds: number): string {
  return countWords(Number(minutesText(seconds)), 'minute');
}

/** The most a transaction costs, rounded up: "1.88 XLM at most", "0.00009 XLM at most". */
export function feeWords(fee: string): string {
  const unit = Number(fee) >= 0.01 ? 100 : 100_000;

  return `${Math.ceil(Number(fee) * unit) / unit} XLM at most`;
}

/** What happens to a swap while the FX market is closed. */
export function closedWords(closedHours: ClosedHours): string {
  switch (closedHours.kind) {
    case ClosedHoursKind.None:
      return 'The same limit';
    case ClosedHoursKind.Refuse:
      return 'Every swap refused';
    case ClosedHoursKind.Limit:
      return `${percentOf(closedHours.maxShortfallBps)} at most`;
  }
}
