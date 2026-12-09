import type { Pair } from '@fair-fx/core';
import { QuoteRequestError } from './quote.error.ts';

/** The pair of `pairs` with id `id`. Throws a QuoteRequestError, naming the pairs there are, when none has it. */
export function requestedPair(pairs: readonly Pair[], id: string): Pair {
  const pair = pairs.find((candidate) => candidate.id === id);
  if (pair === undefined) {
    throw new QuoteRequestError(`pair ${id} is not configured (${pairs.map((known) => known.id).join(', ')})`);
  }

  return pair;
}
