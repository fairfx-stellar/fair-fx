import { z } from 'zod';
import { ActivityResult } from './activity.types.ts';

export const activityBaseSchema = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  input: z.string(),
  output: z.string(),
  result: z.enum(ActivityResult),
  hash: z.string().optional(),
});

/** What the browser keeps. It can be from an older version, or changed by hand, so it is checked. */
export const activitySchema = z.array(
  z.discriminatedUnion('kind', [
    activityBaseSchema.extend({
      kind: z.literal('swap'),
      venue: z.string(),
      paid: z.string(),
      received: z.string().optional(),
      shortfallBps: z.number().optional(),
      refusal: z.string().optional(),
    }),
    activityBaseSchema.extend({ kind: z.literal('limit'), limitBps: z.number().optional() }),
  ]),
);
