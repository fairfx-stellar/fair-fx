import { unixSecondsOf } from '@fair-fx/core';
import type { z } from 'zod';
import { SECONDS_PER_DAY } from './request.constants.ts';
import type { TimeRange } from './request.types.ts';

/**
 * `schema`, refusing a range that ends at or before its start, or one longer than `maxSeconds`, a whole
 * number of days. What a request may read in one go is bounded by this and nothing else.
 */
export function boundedRange<Query extends TimeRange>(schema: z.ZodType<Query>, maxSeconds: number): z.ZodType<Query> {
  return schema
    .refine((query) => query.from < query.to, { message: 'from must be before to', path: ['to'] })
    .refine((query) => unixSecondsOf(query.to) - unixSecondsOf(query.from) <= BigInt(maxSeconds), {
      message: `from and to must be at most ${maxSeconds / SECONDS_PER_DAY} days apart`,
      path: ['to'],
    });
}
