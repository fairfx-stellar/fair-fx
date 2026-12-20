import { Direction, ReferenceState } from '@fair-fx/core';
import { z } from 'zod';
import { ApiErrorCode, SECONDS_PER_MINUTE, STALE_AFTER_SECONDS } from './api.constants.ts';
import type { ErrorResponse } from './api.types.ts';

/** A time as the API writes it: ISO 8601 in UTC, like `2026-11-26T08:56:00.000Z`. */
export const timeSchema = z.iso.datetime();

/** An amount or a rate as the API writes it: a plain decimal number in a string, never a float. */
export const decimalSchema = z.string().regex(/^\d+(\.\d+)?$/, 'expected a decimal number');

/** The pair and the direction of a request, as its response repeats them. */
export const askedPairSchema = z.string().describe('The pair asked for.');
export const askedDirectionSchema = z.enum(Direction).describe('The direction asked for.');

/** A venue as a response names it. */
export const venueNameSchema = z.string().describe('The id of the venue, like `sdex`.');

/** What every response says about its venue amounts. */
export const noteSchema = z.string().describe('Always says that the amounts are quotes, not executed trades.');

/** Why a quote has no amount, as every response with quotes describes it. */
export const causeSchema = z
  .string()
  .nullable()
  .describe('Why there is no amount: the kind of `no_route` or of `error`. `null` for an `ok` quote.');

/** A shortfall as every response with quotes describes it. */
export const shortfallSchema = z
  .int()
  .nullable()
  .describe(
    'How far `amount_out` is under what the amount is worth at the reference price, in basis points. ' +
      'Positive: the venue pays less. Negative: it pays more. `null` unless the quote is `ok` ' +
      'and the run had a reference to compare it with.',
  );

/** The fields of a `RunStamp`, spread into the schema of each response that carries one. */
export const runStampShape = {
  run_time: timeSchema.describe('When the run started, ISO 8601 in UTC. Its quotes were taken in the seconds after.'),
  stale: z
    .boolean()
    .describe(
      `True when the run started more than ${STALE_AFTER_SECONDS / SECONDS_PER_MINUTE} minutes ago: the collector ` +
        'has missed runs, and the data is too old to act on.',
    ),
  reference_state: z
    .enum(ReferenceState)
    .describe('What the run could say about its reference price. Only a `fresh` or `closed` run has a shortfall.'),
};

export const errorResponseSchema: z.ZodType<ErrorResponse> = z.object({
  error: z
    .object({
      code: z.enum(ApiErrorCode).describe('Why the request got no data. A program reads this.'),
      message: z.string().describe('For a person to read. It may change.'),
    })
    .describe('The one field of the body.'),
});
