import { GuardRefusalError, type GuardKey, type GuardPolicy, type SentTransaction } from '@fair-fx/core';
import {
  guardKeyArgs,
  guardRefusalOf,
  policyToScVal,
  sendContractCall,
  sorobanServer,
  TransactionError,
  type KeypairSigner,
} from '@fair-fx/core/stellar';
import { Contract, type xdr } from '@stellar/stellar-sdk';
import type { E2eRun } from '../run/index.ts';
import { hasAuthError } from './has-auth-error.ts';

/**
 * Calls `method` of the run's guard with `args`, from `caller`'s account and signed by it alone, so the
 * guard sees no other signature than the caller's.
 */
export async function callGuardAs(run: E2eRun, caller: KeypairSigner, method: string, args: xdr.ScVal[]): Promise<SentTransaction> {
  const { endpoints } = run;
  const call = new Contract(run.guardId).call(method, ...args);
  const sent = await sendContractCall(sorobanServer(endpoints), endpoints.passphrase, caller.account, call, caller.signer);

  return sent.transaction;
}

/** Sets `policy` for `key` on the run's guard, as `caller`. */
export function setPolicyAs(run: E2eRun, caller: KeypairSigner, key: GuardKey, policy: GuardPolicy): Promise<SentTransaction> {
  return callGuardAs(run, caller, 'set_policy', [...guardKeyArgs(key), policyToScVal(policy)]);
}

/**
 * The transaction `error` reports when the network applied it and failed it with an authorization error,
 * read from its diagnostic events, else `undefined`.
 */
export async function authRejection(run: E2eRun, error: unknown): Promise<SentTransaction | undefined> {
  if (!(error instanceof TransactionError) || error.sent === undefined) {
    return undefined;
  }

  const applied = await sorobanServer(run.endpoints).getTransaction(error.sent.hash);
  const events = applied.status === 'NOT_FOUND' ? [] : (applied.diagnosticEventsXdr ?? []);

  return hasAuthError(events) ? error.sent : undefined;
}

/** `error` as the refusal of the run's guard when the guard raised it, else `undefined`. */
export function guardRefusal(run: E2eRun, error: unknown): GuardRefusalError | undefined {
  const mapped = guardRefusalOf(error, run.guardId);

  return mapped instanceof GuardRefusalError ? mapped : undefined;
}
