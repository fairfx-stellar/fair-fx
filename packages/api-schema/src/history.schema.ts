import { QuoteStatus, ReferenceState } from '@fair-fx/core';
import { z } from 'zod';
import {
  askedDirectionSchema,
  askedPairSchema,
  causeSchema,
  decimalSchema,
  noteSchema,
  shortfallSchema,
  timeSchema,
  venueNameSchema,
} from './api.schema.ts';
import type { HistoryResponse } from './history.types.ts';

export const historyResponseSchema: z.ZodType<HistoryResponse> = z.object({
  pair: askedPairSchema,
  direction: askedDirectionSchema,
  venue: venueNameSchema,
  amount: decimalSchema.describe('In whole units of the input token. A rung of the ladder.'),
  from: timeSchema.describe('The range read: runs of the 5 minute slots at or after `from` and before `to`.'),
  to: timeSchema.describe('The end of the range read, not included.'),
  points: z
    .array(
      z.object({
        run_time: timeSchema.describe('When the run started.'),
        reference_state: z.enum(ReferenceState).describe('What that run could say about its reference price.'),
        status: z.enum(QuoteStatus).describe('Only an `ok` quote has an amount out.'),
        cause: causeSchema,
        amount_out: decimalSchema.nullable().describe('In whole units of the output token. `null` unless the quote is `ok`.'),
        shortfall_bps: shortfallSchema,
      }),
    )
    .describe('Oldest first. A run that did not ask the venue for the amount has no point.'),
  note: noteSchema,
});
