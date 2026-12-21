import { HistoryRange } from '../api/index.ts';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** How far back each range reaches, in milliseconds. */
export const RANGE_MS: Record<HistoryRange, number> = {
  [HistoryRange.Day]: DAY_MS,
  [HistoryRange.Week]: 7 * DAY_MS,
  [HistoryRange.Month]: 30 * DAY_MS,
};

/**
 * The runs one point of the chart stands for: every run over a day, an hour of runs over a week and
 * four hours over a month, so a line has 168 to 288 points instead of up to 8,640.
 */
export const BUCKET_MS: Record<HistoryRange, number> = {
  [HistoryRange.Day]: 5 * MINUTE_MS,
  [HistoryRange.Week]: HOUR_MS,
  [HistoryRange.Month]: 4 * HOUR_MS,
};

/** The time between two ticks of the time axis. */
export const TICK_MS: Record<HistoryRange, number> = {
  [HistoryRange.Day]: 4 * HOUR_MS,
  [HistoryRange.Week]: DAY_MS,
  [HistoryRange.Month]: 7 * DAY_MS,
};

/** About how many ticks the value axis has. */
export const VALUE_TICKS = 5;

/** What one point of the chart is, said under it. */
export const BUCKET_WORDS: Record<HistoryRange, string> = {
  [HistoryRange.Day]: 'Each point is one run, every 5 minutes.',
  [HistoryRange.Week]: 'Each point is the mean of an hour of runs.',
  [HistoryRange.Month]: 'Each point is the mean of 4 hours of runs.',
};

/** The size a history shows until a reader picks another, in whole units of the input token. */
export const DEFAULT_HISTORY_SIZE = '10000';
