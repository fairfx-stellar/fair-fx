import { ClosedHoursKind, Direction, Network, VenueId } from '@fair-fx/sdk';
import { z } from 'zod';
import {
  GuardCommand,
  type CheckArgs,
  type FloorArgs,
  type GuardCommandArgs,
  type PolicySetArgs,
  type PolicyShowArgs,
  type SwapArgs,
} from './guard.types.ts';

const guardFields = {
  owner: z.string().min(1),
  pair: z.string().min(1),
  direction: z.enum(Direction).default(Direction.BaseToQuote),
  network: z.enum(Network).default(Network.Mainnet),
};

export const policyShowArgsSchema: z.ZodType<PolicyShowArgs> = z
  .strictObject(guardFields)
  .transform((args) => ({ command: GuardCommand.PolicyShow as const, ...args }));

const wholeNumber = z
  .string()
  .regex(/^\d+$/, 'expected a whole number of zero or more')
  .transform(Number);

export const policySetArgsSchema: z.ZodType<PolicySetArgs> = z
  .strictObject({
    owner: z.string().min(1).optional(),
    pair: guardFields.pair,
    direction: guardFields.direction,
    network: guardFields.network,
    'max-shortfall-bps': wholeNumber,
    'max-amount': z.string().min(1),
    'max-oracle-age': wholeNumber.optional(),
    closed: z.enum(ClosedHoursKind).default(ClosedHoursKind.Refuse),
    'closed-limit-bps': wholeNumber.optional(),
    venues: z.string().optional(),
  })
  .refine((args) => (args.closed === ClosedHoursKind.Limit) === (args['closed-limit-bps'] !== undefined), {
    message: '--closed-limit-bps goes with --closed limit, and only with it',
    path: ['closed-limit-bps'],
  })
  .transform((args) => ({
    command: GuardCommand.PolicySet as const,
    owner: args.owner,
    pair: args.pair,
    direction: args.direction,
    network: args.network,
    maxShortfallBps: args['max-shortfall-bps'],
    maxAmount: args['max-amount'],
    maxOracleAge: args['max-oracle-age'],
    closed: args.closed,
    closedLimitBps: args['closed-limit-bps'],
    venues: args.venues === undefined ? [] : args.venues.split(',').map((venue) => venue.trim()),
  }));

export const floorArgsSchema: z.ZodType<FloorArgs> = z
  .strictObject({ ...guardFields, amount: z.string().min(1) })
  .transform((args) => ({ command: GuardCommand.Floor as const, ...args }));

export const checkArgsSchema: z.ZodType<CheckArgs> = z
  .strictObject({ ...guardFields, amount: z.string().min(1), out: z.string().min(1) })
  .transform(({ out, ...args }) => ({ command: GuardCommand.Check as const, ...args, amountOut: out }));

export const swapArgsSchema: z.ZodType<SwapArgs> = z
  .strictObject({ ...guardFields, amount: z.string().min(1), venue: z.enum(VenueId) })
  .transform((args) => ({ command: GuardCommand.Swap as const, ...args }));

/** The arguments each guard command takes. */
export const guardArgsSchemas: Readonly<Record<GuardCommand, z.ZodType<GuardCommandArgs>>> = {
  [GuardCommand.PolicyShow]: policyShowArgsSchema,
  [GuardCommand.PolicySet]: policySetArgsSchema,
  [GuardCommand.Floor]: floorArgsSchema,
  [GuardCommand.Check]: checkArgsSchema,
  [GuardCommand.Swap]: swapArgsSchema,
};
