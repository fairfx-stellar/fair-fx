import { Direction, QuoteStatus, ReferenceSource } from '@fair-fx/core';
import { z } from 'zod';
import { decimalSchema, runStampShape, timeSchema } from './api.schema.ts';
import type { RatesResponse } from './rates.types.ts';

export const ratesResponseSchema: z.ZodType<RatesResponse> = z.object({
  ...runStampShape,
  pair: z.string(),
  direction: z.enum(Direction),
  amount: decimalSchema,
  reference: z
    .object({ source: z.enum(ReferenceSource), symbol: z.string(), rate: decimalSchema, oracle_time: timeSchema })
    .nullable(),
  venues: z.array(
    z.object({
      venue: z.string(),
      status: z.enum(QuoteStatus),
      cause: z.string().nullable(),
      amount_out: decimalSchema.nullable(),
      rate: decimalSchema.nullable(),
      shortfall_bps: z.int().nullable(),
    }),
  ),
  note: z.string(),
});
