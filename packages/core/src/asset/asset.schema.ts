import { z } from 'zod';
import { accountId, contractId, LARGEST_EXPONENT_OF_TEN_IN_I128 } from '../shared/index.ts';
import { Fiat, type PinnedAsset } from './asset.types.ts';

export const pinnedAssetSchema: z.ZodType<PinnedAsset> = z.strictObject({
  contract: contractId.describe("Contract ID of the asset's Stellar Asset Contract."),
  code: z
    .string()
    .regex(/^[A-Za-z0-9]{1,12}$/, 'expected an asset code of 1 to 12 letters or digits')
    .describe('Classic asset code, 1 to 12 letters or digits.'),
  issuer: accountId.describe('Account ID of the issuer.'),
  fiat: z.enum(Fiat).describe('The fiat currency of the token, as the reference feed names it.'),
  decimals: z
    .int()
    .min(0)
    .max(LARGEST_EXPONENT_OF_TEN_IN_I128)
    .describe('How many decimals the ledger keeps of an amount of the token.'),
});
