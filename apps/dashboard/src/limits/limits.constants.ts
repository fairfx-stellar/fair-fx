import { DEFAULT_MARKET_HOURS, type WeeklyWindow } from '@fair-fx/core';

/** 100 percent, the most the contract takes for a limit. */
export const MOST_BPS = 10_000;

/** The youngest age the contract takes for the FX rate, in seconds: the feed sets a price every 300. */
export const LEAST_AGE_SECONDS = 360;

/** The most venues the contract keeps in one limit. */
export const MOST_VENUES = 8;

/** The largest amount the contract can hold, in the smallest unit of a token: its type is i128. */
export const LARGEST_AMOUNT = 2n ** 127n - 1n;

/** Digits after the point: of a percentage, since the contract counts in hundredths of one, and of minutes, enough for whole seconds. */
export const PERCENT_DIGITS = 2;
export const MINUTE_DIGITS = 2;

/** What the form starts with: 1 %, 25,000 in one swap, 15 minutes, and 3 % for closed hours when they have a limit. */
export const FIRST_LIMIT = '1';
export const FIRST_MOST = 25_000;
export const FIRST_MINUTES = '15';
export const FIRST_CLOSED_LIMIT = '3';

/** When the FX market is taken to be closed, as every page counts it. */
export const CLOSED_WINDOW: WeeklyWindow = DEFAULT_MARKET_HOURS.closedWindow ?? { start: 0, end: 0 };
