import { z } from 'zod';
import {
  ClosedHoursKind,
  type ClosedHours,
  type GuardEvaluation,
  type GuardPolicy,
  type SwapResult,
} from './guard.types.ts';

// The shapes are what `scValToNative` makes of the contract's types: struct fields keep their
// snake_case names, an enum is an array of its variant name and its values, i128 and u64 are bigints.

const windowSchema = z.strictObject({ start: z.int().nonnegative(), end: z.int().nonnegative() });

const closedHoursSchema: z.ZodType<ClosedHours> = z.union([
  z.tuple([z.literal('None')]).transform((): ClosedHours => ({ kind: ClosedHoursKind.None })),
  z
    .tuple([z.literal('Refuse'), windowSchema])
    .transform(([, window]): ClosedHours => ({ kind: ClosedHoursKind.Refuse, window })),
  z
    .tuple([z.literal('Limit'), windowSchema, z.int().nonnegative()])
    .transform(([, window, maxShortfallBps]): ClosedHours => ({ kind: ClosedHoursKind.Limit, window, maxShortfallBps })),
]);

const policySchema: z.ZodType<GuardPolicy> = z
  .strictObject({
    fiat_in: z.string(),
    fiat_out: z.string(),
    decimals_in: z.int().nonnegative(),
    decimals_out: z.int().nonnegative(),
    max_shortfall_bps: z.int().nonnegative(),
    max_oracle_age: z.bigint(),
    closed_hours: closedHoursSchema,
    max_amount_in: z.bigint(),
    venues: z.array(z.string()),
  })
  .transform((policy) => ({
    fiatIn: policy.fiat_in,
    fiatOut: policy.fiat_out,
    decimalsIn: policy.decimals_in,
    decimalsOut: policy.decimals_out,
    maxShortfallBps: policy.max_shortfall_bps,
    maxOracleAge: policy.max_oracle_age,
    closedHours: policy.closed_hours,
    maxAmountIn: policy.max_amount_in,
    venues: policy.venues,
  }));

/** `get_policy`: the policy, or `null` for a direction with none. */
export const policyResponseSchema: z.ZodType<GuardPolicy | null> = z.union([policySchema, z.null()]);

/** `floor` and `check`. */
export const evaluationResponseSchema: z.ZodType<GuardEvaluation> = z
  .strictObject({ ref_out: z.bigint(), floor: z.bigint(), oracle_time: z.bigint(), market_closed: z.boolean() })
  .transform((evaluation) => ({
    refOut: evaluation.ref_out,
    floor: evaluation.floor,
    oracleTime: evaluation.oracle_time,
    marketClosed: evaluation.market_closed,
  }));

/** `guarded_swap`. */
export const swapResultResponseSchema: z.ZodType<SwapResult> = z
  .strictObject({
    spent: z.bigint(),
    received: z.bigint(),
    ref_out: z.bigint(),
    floor: z.bigint(),
    oracle_time: z.bigint(),
    market_closed: z.boolean(),
  })
  .transform((result) => ({
    spent: result.spent,
    received: result.received,
    refOut: result.ref_out,
    floor: result.floor,
    oracleTime: result.oracle_time,
    marketClosed: result.market_closed,
  }));
