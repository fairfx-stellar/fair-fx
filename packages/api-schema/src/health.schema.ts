import { z } from 'zod';
import { runStampShape, venueNameSchema } from './api.schema.ts';
import type { HealthResponse } from './health.types.ts';

const count = z.int().min(0);

export const healthResponseSchema: z.ZodType<HealthResponse> = z.object({
  ...runStampShape,
  venues: z
    .array(
      z.object({
        venue: venueNameSchema,
        ok: count.describe('Quotes the venue answered with an amount.'),
        no_route: count.describe('Quotes the venue had no way to make.'),
        error: count.describe('Quotes with no usable answer from the venue.'),
      }),
    )
    .describe('How many quotes of the run each venue answered each way, over every pair, direction and size.'),
});
