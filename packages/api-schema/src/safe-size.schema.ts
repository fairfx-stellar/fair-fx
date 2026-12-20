import { Direction } from '@fair-fx/core';
import { z } from 'zod';
import { decimalSchema, runStampShape } from './api.schema.ts';
import type { SafeSizeResponse } from './safe-size.types.ts';

export const safeSizeResponseSchema: z.ZodType<SafeSizeResponse> = z.object({
  ...runStampShape,
  pair: z.string(),
  direction: z.enum(Direction),
  max_shortfall_bps: z.int(),
  venues: z.array(z.object({ venue: z.string(), safe_size: decimalSchema })),
  note: z.string(),
});
