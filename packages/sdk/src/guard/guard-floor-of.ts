import { activeLimitBps, formatDecimalAmount } from '@fair-fx/core';
import type { FloorReading, GuardFloor } from './guard.types.ts';

/** `reading` in whole units of a token with `decimalsOut` decimals, with the limit its policy puts in force. */
export function guardFloorOf({ evaluation, policy }: FloorReading, decimalsOut: number): GuardFloor {
  return {
    refOut: formatDecimalAmount(evaluation.refOut, decimalsOut),
    floor: formatDecimalAmount(evaluation.floor, decimalsOut),
    limitBps: activeLimitBps(policy, evaluation.marketClosed),
    oracleTime: Number(evaluation.oracleTime),
    marketClosed: evaluation.marketClosed,
  };
}
