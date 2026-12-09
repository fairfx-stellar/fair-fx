import { contractId } from '@fair-fx/core';
import { RequestError } from './request.error.ts';

/** `venues` when each has the shape of a contract ID (`C...`). Throws a RequestError naming the first that does not. */
export function requestVenues(venues: readonly string[]): readonly string[] {
  const wrong = venues.find((venue) => !contractId.safeParse(venue).success);
  if (wrong !== undefined) {
    throw new RequestError(`venue ${wrong} is not a contract ID (C...)`);
  }

  return venues;
}
