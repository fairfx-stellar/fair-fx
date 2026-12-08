import { Direction, Network } from '@fair-fx/sdk';
import { z } from 'zod';
import { GuardCommand, type CheckArgs, type FloorArgs, type GuardCommandArgs, type PolicyShowArgs } from './guard.types.ts';

const guardFields = {
  owner: z.string().min(1),
  pair: z.string().min(1),
  direction: z.enum(Direction).default(Direction.BaseToQuote),
  network: z.enum(Network).default(Network.Mainnet),
};

export const policyShowArgsSchema: z.ZodType<PolicyShowArgs> = z
  .strictObject(guardFields)
  .transform((args) => ({ command: GuardCommand.PolicyShow as const, ...args }));

export const floorArgsSchema: z.ZodType<FloorArgs> = z
  .strictObject({ ...guardFields, amount: z.string().min(1) })
  .transform((args) => ({ command: GuardCommand.Floor as const, ...args }));

export const checkArgsSchema: z.ZodType<CheckArgs> = z
  .strictObject({ ...guardFields, amount: z.string().min(1), out: z.string().min(1) })
  .transform(({ out, ...args }) => ({ command: GuardCommand.Check as const, ...args, amountOut: out }));

/** The arguments each guard command takes. */
export const guardArgsSchemas: Readonly<Record<GuardCommand, z.ZodType<GuardCommandArgs>>> = {
  [GuardCommand.PolicyShow]: policyShowArgsSchema,
  [GuardCommand.Floor]: floorArgsSchema,
  [GuardCommand.Check]: checkArgsSchema,
};
