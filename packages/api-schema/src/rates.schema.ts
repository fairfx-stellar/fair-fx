import { QuoteStatus, ReferenceSource } from '@fair-fx/core';
import { z } from 'zod';
import {
  askedDirectionSchema,
  askedPairSchema,
  causeSchema,
  decimalSchema,
  noteSchema,
  runStampShape,
  shortfallSchema,
  timeSchema,
  venueNameSchema,
} from './api.schema.ts';
import type { RatesResponse } from './rates.types.ts';

export const ratesResponseSchema: z.ZodType<RatesResponse> = z.object({
  ...runStampShape,
  pair: askedPairSchema,
  direction: askedDirectionSchema,
  amount: decimalSchema.describe('In whole units of the input token. A rung of the ladder.'),
  reference: z
    .object({
      source: z.enum(ReferenceSource).describe('Where the price was read from.'),
      symbol: z.string().describe('The currency priced, for example `EUR`.'),
      rate: decimalSchema.describe('USD for one unit of `symbol`.'),
      oracle_time: timeSchema.describe('When the feed set the price.'),
    })
    .nullable()
    .describe(
      'The reference price the run compared its quotes with: a fiat FX rate, not the price of a token. ' +
        '`null` when the run read no price.',
    ),
  venues: z
    .array(
      z.object({
        venue: venueNameSchema,
        status: z.enum(QuoteStatus).describe('Only an `ok` quote has an amount out and a rate.'),
        cause: causeSchema,
        amount_out: decimalSchema.nullable().describe('In whole units of the output token.'),
        rate: decimalSchema.nullable().describe('Output token per unit of input token, cut to 7 decimals.'),
        shortfall_bps: shortfallSchema,
      }),
    )
    .describe('What each venue answered for the amount.'),
  note: noteSchema,
});
