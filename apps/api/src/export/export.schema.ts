import { MAX_EXPORT_SECONDS } from '@fair-fx/api-schema';
import { z } from 'zod';
import { boundedRange, fromField, pairField, toField } from '../request/index.ts';
import type { ExportRequest } from './export.types.ts';

export const exportQuerySchema: z.ZodType<ExportRequest> = boundedRange(
  z.strictObject({ pair: pairField, from: fromField, to: toField }),
  MAX_EXPORT_SECONDS,
);
