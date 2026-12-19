import { Direction, Network, pinnedAssetSchema } from '@fair-fx/core';
import { z } from 'zod';
import { decimalSchema } from './api.schema.ts';
import type { PairsResponse } from './pairs.types.ts';

export const pairsResponseSchema: z.ZodType<PairsResponse> = z.object({
  network: z.enum(Network),
  ladder: z.array(decimalSchema),
  directions: z.array(z.enum(Direction)),
  pairs: z.array(z.object({ pair: z.string(), base: pinnedAssetSchema, quote: pinnedAssetSchema })),
});
