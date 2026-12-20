import { z } from 'zod';
import { directionField, pairField } from '../request/index.ts';
import { LARGEST_SHORTFALL_BPS } from './safe-size.constants.ts';
import type { SafeSizeQuery } from './safe-size.types.ts';

export const safeSizeQuerySchema: z.ZodType<SafeSizeQuery> = z.strictObject({
  pair: pairField,
  direction: directionField,
  max_shortfall_bps: z
    .string()
    .regex(/^\d+$/, 'expected a whole number of basis points, like 100')
    .transform(Number)
    .pipe(z.int().max(LARGEST_SHORTFALL_BPS))
    .describe(
      `The limit in basis points under the FX rate: \`100\` is 1 percent. At most \`${LARGEST_SHORTFALL_BPS}\`.`,
    ),
});
