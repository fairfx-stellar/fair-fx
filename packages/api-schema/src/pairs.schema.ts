import { Direction, Network, pinnedAssetSchema } from '@fair-fx/core';
import { z } from 'zod';
import { decimalSchema } from './api.schema.ts';
import type { PairsResponse } from './pairs.types.ts';

export const pairsResponseSchema: z.ZodType<PairsResponse> = z.object({
  network: z.enum(Network).describe('The Stellar network the quotes are taken on.'),
  ladder: z
    .array(decimalSchema)
    .describe('The sizes quoted, in whole units of the input token, smallest first. An `amount` parameter is one of them.'),
  directions: z.array(z.enum(Direction)).describe('The directions quoted for every pair. A `direction` parameter is one of them.'),
  pairs: z
    .array(
      z.object({
        pair: z.string().describe('`BASE/QUOTE`, for example `USDC/EURC`: the `pair` parameter of the other endpoints.'),
        base: pinnedAssetSchema.describe('The first token of the pair, pinned by contract and by code plus issuer.'),
        quote: pinnedAssetSchema.describe('The second token, pinned the same way.'),
      }),
    )
    .describe('The pairs quoted.'),
});
