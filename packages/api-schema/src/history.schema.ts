import { Direction, QuoteStatus, ReferenceState } from '@fair-fx/core';
import { z } from 'zod';
import { decimalSchema, timeSchema } from './api.schema.ts';
import type { HistoryResponse } from './history.types.ts';

export const historyResponseSchema: z.ZodType<HistoryResponse> = z.object({
  pair: z.string(),
  direction: z.enum(Direction),
  venue: z.string(),
  amount: decimalSchema,
  from: timeSchema,
  to: timeSchema,
  points: z.array(
    z.object({
      run_time: timeSchema,
      reference_state: z.enum(ReferenceState),
      status: z.enum(QuoteStatus),
      cause: z.string().nullable(),
      amount_out: decimalSchema.nullable(),
      shortfall_bps: z.int().nullable(),
    }),
  ),
  note: z.string(),
});
