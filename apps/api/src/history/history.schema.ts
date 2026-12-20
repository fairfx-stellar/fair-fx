import { MAX_HISTORY_SECONDS } from '@fair-fx/api-schema';
import { VenueId } from '@fair-fx/core';
import { z } from 'zod';
import { amountField, boundedRange, directionField, fromField, pairField, toField } from '../request/index.ts';
import type { HistoryRequest } from './history.types.ts';

export const historyQuerySchema: z.ZodType<HistoryRequest> = boundedRange(
  z.strictObject({
    pair: pairField,
    direction: directionField,
    venue: z.enum(VenueId).describe('The venue whose answers are read. One the collector does not quote has no points.'),
    amount: amountField,
    from: fromField,
    to: toField,
  }),
  MAX_HISTORY_SECONDS,
);
