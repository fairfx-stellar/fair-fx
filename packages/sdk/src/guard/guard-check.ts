import { formatDecimalAmount, readGuardCheck, shortfallBps, type Pair } from '@fair-fx/core';
import { requestAmount } from '../request/index.ts';
import { guardFloorOf } from './guard-floor-of.ts';
import type { CheckReport, GuardCheckRequest, GuardPorts } from './guard.types.ts';
import { readFloor } from './read-floor.ts';
import { resolveGuardRequest } from './resolve-guard-request.ts';

/**
 * Whether the owner's policy accepts `request.amountOut` for `request.amount`, as `guarded_swap`
 * judges what arrived, with the floor and the shortfall beside it, so a refusal says by how much.
 * Throws a RequestError for a request that cannot be asked. Reads only: nothing is signed or sent.
 */
export async function guardCheck(ports: GuardPorts, pairs: readonly Pair[], request: GuardCheckRequest): Promise<CheckReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);
  const amountIn = requestAmount(request.amount, subject.input);
  const amountOut = requestAmount(request.amountOut, subject.output);
  const [check, reading] = await Promise.all([
    readGuardCheck(ports.guard, key, amountIn, amountOut),
    readFloor(ports, key, amountIn),
  ]);

  return {
    ...subject,
    amountIn: formatDecimalAmount(amountIn, subject.input.decimals),
    amountOut: formatDecimalAmount(amountOut, subject.output.decimals),
    refusal: 'refusal' in check ? check.refusal : null,
    floor: 'value' in reading ? guardFloorOf(reading.value, subject.output.decimals) : null,
    shortfallBps: 'value' in reading ? shortfallBps(reading.value.evaluation.refOut, amountOut) : null,
  };
}
