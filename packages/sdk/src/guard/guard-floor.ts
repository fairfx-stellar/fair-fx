import { formatDecimalAmount, type Pair } from '@fair-fx/core';
import { requestAmount } from '../request/index.ts';
import { guardFloorOf } from './guard-floor-of.ts';
import type { FloorReport, GuardAmountRequest, GuardPorts } from './guard.types.ts';
import { readFloor } from './read-floor.ts';
import { resolveGuardRequest } from './resolve-guard-request.ts';

/**
 * The least the owner's policy accepts for `request.amount`: the floor a Mode B path payment sets as
 * its minimum. Throws a RequestError for a request that cannot be asked. Reads only.
 */
export async function guardFloor(ports: GuardPorts, pairs: readonly Pair[], request: GuardAmountRequest): Promise<FloorReport> {
  const { subject, key } = resolveGuardRequest(pairs, request);
  const amountIn = requestAmount(request.amount, subject.input);
  const reading = await readFloor(ports, key, amountIn);

  return {
    ...subject,
    amountIn: formatDecimalAmount(amountIn, subject.input.decimals),
    outcome: 'refusal' in reading ? reading : { floor: guardFloorOf(reading.value, subject.output.decimals) },
  };
}
