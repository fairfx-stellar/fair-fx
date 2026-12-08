import { accountId } from '@fair-fx/core';
import { RequestError } from './request.error.ts';

/** `owner` when it has the shape of an account ID (`G...`). Throws a RequestError otherwise. */
export function requestOwner(owner: string): string {
  if (!accountId.safeParse(owner).success) {
    throw new RequestError(`owner ${owner} is not an account ID (G...)`);
  }

  return owner;
}
