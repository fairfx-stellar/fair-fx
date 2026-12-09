import { accountId } from '@fair-fx/core';
import { RequestError } from './request.error.ts';

/** `account` when it has the shape of an account ID (`G...`). Throws a RequestError naming its `role` otherwise. */
export function requestAccount(account: string, role: string): string {
  if (!accountId.safeParse(account).success) {
    throw new RequestError(`${role} ${account} is not an account ID (G...)`);
  }

  return account;
}
