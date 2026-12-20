import { RequestError } from './request.error.ts';
import type { RequestedSwap, Rung } from './request.types.ts';
import { rungsOf } from './rungs-of.ts';

/**
 * The rung of `ladder` that is `units` whole units of the input token of `swap`. Throws a RequestError
 * for a size in between: only the rungs are quoted.
 */
export function requireRung(ladder: readonly bigint[], swap: RequestedSwap, units: bigint): Rung {
  const rung = rungsOf(ladder, swap).find((candidate) => candidate.units === units);
  if (rung === undefined) {
    throw new RequestError(`amount: expected one of ${ladder.join(', ')}, got ${units}`);
  }

  return rung;
}
