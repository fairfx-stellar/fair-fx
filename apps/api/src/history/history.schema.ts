import { MAX_HISTORY_SECONDS } from '@fair-fx/api-schema';
import { instantSchema, VenueId } from '@fair-fx/core';
import { z } from 'zod';
import { amountField, boundedRange, directionField, pairField } from '../request/index.ts';
import type { HistoryRequest } from './history.types.ts';

export const historyQuerySchema: z.ZodType<HistoryRequest> = boundedRange(
  z.strictObject({
    pair: pairField,
    direction: directionField,
    venue: z.enum(VenueId),
    amount: amountField,
    from: instantSchema,
    to: instantSchema,
  }),
  MAX_HISTORY_SECONDS,
);
