import { z } from 'zod';
import { amountField, directionField, pairField } from '../request/index.ts';
import type { RatesQuery } from './rates.types.ts';

export const ratesQuerySchema: z.ZodType<RatesQuery> = z.strictObject({
  pair: pairField,
  direction: directionField,
  amount: amountField,
});
