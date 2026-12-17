import { z } from 'zod';
import { MAX_FEED_TIME_SECONDS, REFERENCE_PRICE_DECIMALS } from './reference.constants.ts';
import type { FeedPrice } from './reference.types.ts';

export const feedDecimalsSchema: z.ZodType<number> = z.literal(REFERENCE_PRICE_DECIMALS);

/** A time the feed returns as a `u64` of Unix seconds, small enough to be a `number` and to be stored. */
export const feedTimeSchema: z.ZodType<bigint> = z.bigint().min(0n).max(MAX_FEED_TIME_SECONDS);

export const feedPriceSchema: z.ZodType<FeedPrice> = z.object({
  price: z.bigint().positive(),
  timestamp: feedTimeSchema,
});
