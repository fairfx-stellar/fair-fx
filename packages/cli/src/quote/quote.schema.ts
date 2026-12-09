import { Direction, Network } from '@fair-fx/sdk';
import { z } from 'zod';
import type { QuoteArgs } from './quote.types.ts';

export const quoteArgsSchema: z.ZodType<QuoteArgs> = z.object({
  pair: z.string().min(1),
  direction: z.enum(Direction).default(Direction.BaseToQuote),
  amount: z.string().min(1),
  network: z.enum(Network).default(Network.Mainnet),
});
