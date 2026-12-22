import { z } from 'zod';

/** The part of Horizon's answer for an account that tells what it holds. */
export const horizonAccountSchema = z.object({
  balances: z.array(
    z.object({
      balance: z.string(),
      asset_type: z.string(),
      asset_code: z.string().optional(),
      asset_issuer: z.string().optional(),
    }),
  ),
});
