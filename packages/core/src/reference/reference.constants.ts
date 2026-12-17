import { Fiat } from '../asset/index.ts';

/** Decimals of every price of the Reflector fiat feed. The contract refuses a feed with any other. */
export const REFERENCE_PRICE_DECIMALS = 14;

/** The feed prices every currency in USD, so it has no entry for USD itself. */
export const REFERENCE_BASE = Fiat.Usd;

/**
 * A price older than this is not one to compare a quote against: 10 minutes, two updates of a feed
 * that sets a price every 5 minutes.
 */
export const MAX_REFERENCE_AGE_SECONDS = 600;

/**
 * The latest time taken from the feed, in Unix seconds: 9999-12-31 23:59:59 UTC, the last one with a
 * 4-digit year. Postgres refuses the ISO 8601 form of a later one. A time in milliseconds is over it too.
 */
export const MAX_FEED_TIME_SECONDS = 253_402_300_799n;
