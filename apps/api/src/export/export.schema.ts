import { MAX_EXPORT_SECONDS } from '@fair-fx/api-schema';
import { instantSchema } from '@fair-fx/core';
import { z } from 'zod';
import { boundedRange, pairField } from '../request/index.ts';
import type { ExportRequest } from './export.types.ts';

export const exportQuerySchema: z.ZodType<ExportRequest> = boundedRange(
  z.strictObject({ pair: pairField, from: instantSchema, to: instantSchema }),
  MAX_EXPORT_SECONDS,
);
