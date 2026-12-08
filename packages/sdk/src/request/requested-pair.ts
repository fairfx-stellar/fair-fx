import type { Pair } from '@fair-fx/core';
import { RequestError } from './request.error.ts';

/** The pair of `pairs` with id `id`. Throws a RequestError, naming the pairs there are, when none has it. */
export function requestedPair(pairs: readonly Pair[], id: string): Pair {
  const pair = pairs.find((candidate) => candidate.id === id);
  if (pair === undefined) {
    throw new RequestError(`pair ${id} is not configured (${pairs.map((known) => known.id).join(', ')})`);
  }

  return pair;
}
