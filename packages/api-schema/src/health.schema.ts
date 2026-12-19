import { z } from 'zod';
import { runStampShape } from './api.schema.ts';
import type { HealthResponse } from './health.types.ts';

const count = z.int().min(0);

export const healthResponseSchema: z.ZodType<HealthResponse> = z.object({
  ...runStampShape,
  venues: z.array(z.object({ venue: z.string(), ok: count, no_route: count, error: count })),
});
