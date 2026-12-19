import { Direction } from '@fair-fx/core';
import { z } from 'zod';

/** `BASE/QUOTE`, for example `USDC/EURC`. Whether the API serves it is checked against the plan. */
export const pairField = z.string().min(1);

export const directionField = z.enum(Direction);

/** A size in whole units of the input token, like `10000`. Whether it is a rung is checked against the ladder. */
export const amountField = z
  .string()
  .regex(/^[1-9]\d*$/, 'expected a whole number of units, like 10000')
  .transform(BigInt);
