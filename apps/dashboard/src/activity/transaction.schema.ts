import { z } from 'zod';

/** The part of Horizon's answer for a transaction that says whether it was applied. */
export const horizonTransactionSchema = z.object({ successful: z.boolean() });

/** What a transaction did to accounts, as Horizon lists it. */
export const horizonEffectsSchema = z.object({
  _embedded: z.object({
    records: z.array(z.object({ type: z.string(), account: z.string().optional(), asset_code: z.string().optional(), amount: z.string().optional() })),
  }),
});
