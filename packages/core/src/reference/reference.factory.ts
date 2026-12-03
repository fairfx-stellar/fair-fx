import { Fiat } from '../asset/index.ts';
import { ReferenceStatus, type FeedPrice, type ReferenceFeed, type ReferencePrice } from './reference.types.ts';

/** What `decimals()` of the mainnet feed answers. A literal, so a wrong production constant fails a test. */
const FEED_DECIMALS = 14;

/**
 * `lastprice` of EUR as the mainnet feed returned it: 1.0953 USD with 14 decimals, set at
 * 2026-11-26 08:55:00 UTC in Unix seconds.
 */
export const EUR_FEED_PRICE: FeedPrice = { price: 109_531_321_156_430n, timestamp: 1_795_683_300n };

/** `expires` of EUR as the mainnet feed returned it on 2026-12-03: 2027-01-27 03:40:16 UTC in Unix seconds. */
export const EUR_FEED_EXPIRES = 1_801_021_216n;

/**
 * A feed that answers the expected decimals, `EUR_FEED_PRICE` and `EUR_FEED_EXPIRES`, with `overrides`
 * replacing any call.
 */
export function buildReferenceFeed(overrides: Partial<ReferenceFeed> = {}): ReferenceFeed {
  return {
    decimals: () => Promise.resolve(FEED_DECIMALS),
    lastPrice: () => Promise.resolve(EUR_FEED_PRICE),
    expires: () => Promise.resolve(EUR_FEED_EXPIRES),
    ...overrides,
  };
}

/**
 * An EUR reading of `EUR_FEED_PRICE`, set at 2026-11-26 08:55:00 UTC and kept by the feed until
 * 2027-01-27 03:40:16 UTC, unless `overrides` says otherwise.
 */
export function buildReferencePrice(overrides: Partial<ReferencePrice> = {}): ReferencePrice {
  return {
    status: ReferenceStatus.Ok,
    fiat: Fiat.Eur,
    price: 109_531_321_156_430n,
    decimals: 14,
    oracleTime: 1_795_683_300,
    expiresAt: 1_801_021_216,
    ...overrides,
  };
}
