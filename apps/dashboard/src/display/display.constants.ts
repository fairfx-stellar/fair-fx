/** The limits a reader can pick, in basis points: 0.5 %, 1 % and 2 %. */
export const LIMITS_BPS = [50, 100, 200] as const;

/** The limit shown until a reader picks another: 1 %. */
export const DEFAULT_LIMIT_BPS = 100;

/** The size the overview and the history start with, in whole units of the input token. */
export const DEFAULT_SIZE = '10000';

export const BPS_PER_PERCENT = 100;

/** Digits after the point of an amount a person reads: cents. */
export const AMOUNT_DIGITS = 2;

/** Digits after the point of an FX rate: as many as a bank writes. */
export const RATE_DIGITS = 4;

/** The decimals a reference price is read with, as `core` takes it. */
export const PRICE_DECIMALS = 14;

export const MS_PER_MINUTE = 60_000;

export const MINUTES_PER_HOUR = 60;

export const SECONDS_PER_HOUR = 3600;

export const SECONDS_PER_DAY = 86_400;

/** The days as a market window counts them, from Monday. */
export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

/** Every time on the dashboard is in UTC, as the collector and the API keep it. */
export const TIME_ZONE = 'UTC';

/** The language the numbers are written in: commas between thousands, a point before decimals. */
export const NUMBER_LOCALE = 'en-US';
