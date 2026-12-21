/** The limits a reader can pick, in basis points: 0.5 %, 1 % and 2 %. */
export const LIMITS_BPS = [50, 100, 200] as const;

/** The limit shown until a reader picks another: 1 %. */
export const DEFAULT_LIMIT_BPS = 100;

/** The sizes the overview compares the venues at, in whole units of the input token. */
export const OVERVIEW_SIZES = ['1000', '10000', '100000'] as const;

export const BPS_PER_PERCENT = 100;

/** Digits after the point of an amount a person reads: cents. */
export const AMOUNT_DIGITS = 2;

/** Digits after the point of an FX rate: enough to see it move. */
export const RATE_DIGITS = 5;

export const MS_PER_MINUTE = 60_000;

export const MINUTES_PER_HOUR = 60;

/** Every time on the dashboard is in UTC, as the collector and the API keep it. */
export const TIME_ZONE = 'UTC';

/** The language the numbers are written in: commas between thousands, a point before decimals. */
export const NUMBER_LOCALE = 'en-US';
