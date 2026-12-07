import { z } from 'zod';
import type { ExportArgs } from './export.types.ts';

/** A day (`2026-11-27`, midnight UTC) or a time with its offset (`2026-11-27T08:20:00Z`). */
export const instantSchema = z.union([z.iso.date(), z.iso.datetime({ offset: true })]).transform((text) => new Date(text));

export const exportArgsSchema: z.ZodType<ExportArgs> = z
  .object({ pair: z.string().min(1), from: instantSchema, to: instantSchema })
  .refine((args) => args.from < args.to, { message: '--from must be before --to', path: ['to'] });
