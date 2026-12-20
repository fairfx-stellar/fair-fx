import { z } from 'zod';
import {
  askedDirectionSchema,
  askedPairSchema,
  decimalSchema,
  noteSchema,
  runStampShape,
  venueNameSchema,
} from './api.schema.ts';
import type { SafeSizeResponse } from './safe-size.types.ts';

export const safeSizeResponseSchema: z.ZodType<SafeSizeResponse> = z.object({
  ...runStampShape,
  pair: askedPairSchema,
  direction: askedDirectionSchema,
  max_shortfall_bps: z.int().describe('The limit asked for, in basis points.'),
  venues: z
    .array(
      z.object({
        venue: venueNameSchema,
        safe_size: decimalSchema.describe(
          'The largest rung of the ladder whose quote is `ok` with a shortfall at or under the limit, every smaller ' +
            'rung passing too, in whole units of the input token. `0` when the smallest rung fails. A rung, never a ' +
            'size in between: only the rungs were quoted.',
        ),
      }),
    )
    .describe('The largest size each venue quoted inside the limit.'),
  note: noteSchema,
});
