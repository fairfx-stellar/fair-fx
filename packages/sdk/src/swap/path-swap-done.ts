import { formatDecimalAmount, shortfallBps, type PaidPath } from '@fair-fx/core';
import { guardFloorOf, type FloorReading, type GuardSubject } from '../guard/index.ts';
import type { SwapDone } from './swap.types.ts';

/** A path payment of `amountIn` that delivered `paid`, held to the floor of `reading`, in whole units. */
export function pathSwapDone(paid: PaidPath, amountIn: bigint, reading: FloorReading, subject: GuardSubject): SwapDone {
  return {
    spent: formatDecimalAmount(amountIn, subject.input.decimals),
    received: formatDecimalAmount(paid.received, subject.output.decimals),
    floor: guardFloorOf(reading, subject.output.decimals),
    shortfallBps: shortfallBps(reading.evaluation.refOut, paid.received),
    transaction: paid.transaction,
  };
}
