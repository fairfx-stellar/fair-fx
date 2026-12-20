import { instantSchema } from '@fair-fx/core';
import { z } from 'zod';
import type { ExportArgs } from './export.types.ts';

export const exportArgsSchema: z.ZodType<ExportArgs> = z
  .object({ pair: z.string().min(1), from: instantSchema, to: instantSchema })
  .refine((args) => args.from < args.to, { message: '--from must be before --to', path: ['to'] });
