import { Direction, instantSchema } from '@fair-fx/core';
import { z } from 'zod';

/** `BASE/QUOTE`, for example `USDC/EURC`. Whether the API serves it is checked against the plan. */
export const pairField = z.string().min(1).describe('`BASE/QUOTE`: one of the pairs `GET /v1/pairs` lists.');

export const directionField = z
  .enum(Direction)
  .describe('Which token is sold: `base_to_quote` sells the first token of the pair, `quote_to_base` the second.');

/** A size in whole units of the input token, like `10000`. Whether it is a rung is checked against the ladder. */
export const amountField = z
  .string()
  .regex(/^[1-9]\d*$/, 'expected a whole number of units, like 10000')
  .transform(BigInt)
  .describe('The size of the swap in whole units of the input token: a rung of the ladder `GET /v1/pairs` lists.');

/** The start of a range of runs. */
export const fromField = instantSchema.describe(
  'Start of the range, included: a day (midnight UTC) or a time with its offset, like `2026-12-01T08:20:00Z`.',
);

/** The end of a range of runs. */
export const toField = instantSchema.describe('End of the range, not included, written like `from`.');
