import { z } from 'zod';
import type { Fiat } from '../asset/index.ts';
import { REFERENCE_BASE, REFERENCE_PRICE_DECIMALS } from './reference.constants.ts';
import { feedDecimalsSchema, feedPriceSchema, feedTimeSchema } from './reference.schema.ts';
import { ReferenceStatus, type ReferencePrice, type ReferenceReading } from './reference.types.ts';

export function baseReference(): ReferencePrice {
  return {
    status: ReferenceStatus.Ok,
    fiat: REFERENCE_BASE,
    price: 10n ** BigInt(REFERENCE_PRICE_DECIMALS),
    decimals: REFERENCE_PRICE_DECIMALS,
    oracleTime: null,
    expiresAt: null,
  };
}

/**
 * Checks what the feed returned for `decimals()`, `lastprice(fiat)` and `expires(fiat)` and turns it
 * into a reading. Never throws.
 *
 * Expected: `rawDecimals` is 14, `rawLastPrice` is a `FeedPrice`, or `null` when the feed has no
 * price, and `rawExpires` is Unix seconds. Anything else gives `invalid`, a missing expiry date
 * included. `rawExpires` is not looked at when there is no price.
 */
export function toReferenceReading(
  fiat: Fiat,
  rawDecimals: unknown,
  rawLastPrice: unknown,
  rawExpires: unknown,
): ReferenceReading {
  const decimals = feedDecimalsSchema.safeParse(rawDecimals);
  if (!decimals.success) {
    return { status: ReferenceStatus.Invalid, fiat, reason: `feed decimals: ${z.prettifyError(decimals.error)}` };
  }

  if (rawLastPrice === null) {
    return { status: ReferenceStatus.Missing, fiat };
  }

  const feedPrice = feedPriceSchema.safeParse(rawLastPrice);
  if (!feedPrice.success) {
    return { status: ReferenceStatus.Invalid, fiat, reason: `feed price: ${z.prettifyError(feedPrice.error)}` };
  }

  const expires = feedTimeSchema.safeParse(rawExpires);
  if (!expires.success) {
    return { status: ReferenceStatus.Invalid, fiat, reason: `feed expires: ${z.prettifyError(expires.error)}` };
  }

  return {
    status: ReferenceStatus.Ok,
    fiat,
    price: feedPrice.data.price,
    decimals: decimals.data,
    oracleTime: Number(feedPrice.data.timestamp),
    expiresAt: Number(expires.data),
  };
}

/**
 * Seconds since the feed set this price, or `null` for the base currency, which never ages.
 *
 * Negative when the price is dated after `nowSeconds`. The feed and the clock that gave `nowSeconds`
 * disagree then, and what to make of the price is the caller's decision.
 */
export function referenceAgeSeconds(reference: ReferencePrice, nowSeconds: number): number | null {
  if (reference.oracleTime === null) {
    return null;
  }

  return nowSeconds - reference.oracleTime;
}
