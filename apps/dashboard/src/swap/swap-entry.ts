import { GuardRefusal } from '@fair-fx/core';
import { ActivityResult, type SwapActivity } from '../activity/index.ts';
import { type Attempt, EndKind, type SwapEnd, UnsignedCause } from './attempt.types.ts';

const REFUSED: Partial<Record<GuardRefusal, ActivityResult>> = {
  [GuardRefusal.BelowFloor]: ActivityResult.BelowLimit,
  [GuardRefusal.MarketClosed]: ActivityResult.MarketClosed,
};

/** The person is shown the swap again after these, so there is nothing to tell yet. */
const GOES_ON: readonly UnsignedCause[] = [UnsignedCause.FloorMoved, UnsignedCause.WalletChanged];

/** What `end` adds to the entry of its swap. */
export function resultOf(end: SwapEnd): Pick<SwapActivity, 'result'> & Partial<SwapActivity> {
  switch (end.kind) {
    case EndKind.Swapped:
      return {
        result: ActivityResult.Swapped,
        hash: end.hash,
        ...(end.received === null ? {} : { received: end.received }),
        ...(end.shortfallBps === null ? {} : { shortfallBps: end.shortfallBps }),
      };
    case EndKind.Refused:
      return { result: REFUSED[end.refusal] ?? ActivityResult.Refused, refusal: end.refusal, ...(end.hash === null ? {} : { hash: end.hash }) };
    case EndKind.Unsigned:
      return { result: ActivityResult.NotSigned };
    case EndKind.Undone:
      return { result: ActivityResult.Failed, hash: end.hash };
    case EndKind.Unknown:
      return { result: ActivityResult.Sent, hash: end.hash };
    default:
      return { result: ActivityResult.Failed };
  }
}

/** The entry of `attempt` in Activity once it ended with `end`, or while it is on its way. `null` for one that goes on. */
export function entryOf({ id, at, plan }: Pick<Attempt, 'id' | 'at' | 'plan'>, end: SwapEnd): SwapActivity | null {
  if (end.kind === EndKind.Unsigned && GOES_ON.includes(end.cause)) {
    return null;
  }

  return { kind: 'swap', id, at, input: plan.input.code, output: plan.output.code, venue: plan.venue, paid: plan.amount, ...resultOf(end) };
}
