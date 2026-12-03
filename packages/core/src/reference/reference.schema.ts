import { z } from 'zod';
import { REFERENCE_PRICE_DECIMALS } from './reference.constants.ts';
import type { FeedPrice } from './reference.types.ts';

export const feedDecimalsSchema: z.ZodType<number> = z.literal(REFERENCE_PRICE_DECIMALS);

/** A time the feed returns as a `u64` of Unix seconds, small enough to be a `number`. */
export const feedTimeSchema: z.ZodType<bigint> = z.bigint().min(0n).max(BigInt(Number.MAX_SAFE_INTEGER));

export const feedPriceSchema: z.ZodType<FeedPrice> = z.object({
  price: z.bigint().positive(),
  timestamp: feedTimeSchema,
});
