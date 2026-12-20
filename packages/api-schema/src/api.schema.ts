import { ReferenceState } from '@fair-fx/core';
import { z } from 'zod';
import { ApiErrorCode } from './api.constants.ts';
import type { ErrorResponse } from './api.types.ts';

/** A time as the API writes it: ISO 8601 in UTC, like `2026-11-26T08:56:00.000Z`. */
export const timeSchema = z.iso.datetime();

/** An amount or a rate as the API writes it: a plain decimal number in a string, never a float. */
export const decimalSchema = z.string().regex(/^\d+(\.\d+)?$/, 'expected a decimal number');

/** The fields of a `RunStamp`, spread into the schema of each response that carries one. */
export const runStampShape = {
  run_time: timeSchema,
  stale: z.boolean(),
  reference_state: z.enum(ReferenceState),
};

export const errorResponseSchema: z.ZodType<ErrorResponse> = z.object({
  error: z.object({ code: z.enum(ApiErrorCode), message: z.string() }),
});
