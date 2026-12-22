import { z } from 'zod';

/** The part of Horizon's answer for a transaction that a receipt shows. */
export const horizonTransactionSchema = z.object({
  successful: z.boolean(),
  ledger: z.number().int(),
  created_at: z.iso.datetime(),
  fee_charged: z.string().regex(/^\d+$/),
});

/** What a transaction did to accounts. Only money that came in is read. */
export const horizonEffectsSchema = z.object({
  _embedded: z.object({
    records: z.array(
      z.object({
        type: z.string(),
        account: z.string().optional(),
        amount: z.string().optional(),
        asset_code: z.string().optional(),
        asset_issuer: z.string().optional(),
      }),
    ),
  }),
});

export const horizonLedgersSchema = z.object({
  _embedded: z.object({ records: z.array(z.object({ closed_at: z.iso.datetime() })).min(1) }),
});
