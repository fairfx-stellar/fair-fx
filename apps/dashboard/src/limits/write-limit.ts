import { type Signer, TRANSACTION_TIMEOUT_SECONDS } from '@fair-fx/core';
import { ActivityResult } from '../activity/index.ts';
import { isNotSigned } from '../wallet/index.ts';
import { type LimitWrite, WriteFailure, WritePhase, type WritePorts, type WriteState } from './limit-write.types.ts';
import { transactionHash } from './prepared-transaction.ts';
import { settleWrite } from './settle-write.ts';

/** How long a transaction holds after it was made, as core makes it. */
export const HOLDS_MS = TRANSACTION_TIMEOUT_SECONDS * 1000;

/** What an ended change is in the activity. One that is not known stays as it was sent. */
export function resultOf({ phase }: WriteState, done: LimitWrite['done']): ActivityResult {
  switch (phase) {
    case WritePhase.Done:
      return done;
    case WritePhase.NotSigned:
      return ActivityResult.NotSigned;
    case WritePhase.Refused:
      return ActivityResult.Refused;
    case WritePhase.Failed:
      return ActivityResult.Failed;
    default:
      return ActivityResult.Sent;
  }
}

/** Whether the network applied the transaction and it failed there, as core's errors say it. */
export function failedOnNetwork(error: unknown): boolean {
  return error instanceof Error && 'sent' in error && error.sent !== undefined;
}

/**
 * Changes a limit: the contract is asked, the wallet signs, the network applies. `ports.tell` hears each
 * step and `ports.keep` keeps the change from the moment it is signed, so that it is not lost with the page.
 * It never sends twice, and it resolves to where the change ended, whatever went wrong.
 */
export async function writeLimit(write: LimitWrite, ports: WritePorts): Promise<WriteState> {
  let hash: string | undefined;
  let askedAt = 0;
  let signedAt = 0;
  const watched: Signer = async (xdr, passphrase) => {
    const known = await transactionHash(xdr, passphrase);
    askedAt = ports.now();
    ports.tell({ phase: WritePhase.Signing });
    const signed = await Promise.race([ports.signer(xdr, passphrase), ports.givenUp]);
    hash = known;
    signedAt = ports.now();
    ports.keep({ ...write.entry, result: ActivityResult.Sent, hash });
    ports.tell({ phase: WritePhase.Sending, hash });

    return signed;
  };

  const end = (state: WriteState) => {
    ports.keep({ ...write.entry, result: resultOf(state, write.done), hash: state.hash });
    ports.tell(state);

    return state;
  };

  ports.tell({ phase: WritePhase.Checking });
  try {
    const outcome = await write.send(watched);

    return end('value' in outcome ? { phase: WritePhase.Done, hash: outcome.value.hash } : { phase: WritePhase.Refused, refusal: outcome.refusal, hash: outcome.sent?.hash });
  } catch (error) {
    if (isNotSigned(error)) {
      return end({ phase: WritePhase.NotSigned });
    }

    if (hash === undefined) {
      const funded = await ports.funded().catch(() => true);

      return end({ phase: WritePhase.Failed, failure: funded ? undefined : WriteFailure.Unfunded });
    }

    if (failedOnNetwork(error)) {
      return end({ phase: WritePhase.Failed, hash });
    }

    ports.tell({ phase: WritePhase.Unsure, hash });
    const settled = await settleWrite(write, hash, askedAt + HOLDS_MS, ports);
    const late = settled.phase === WritePhase.Failed && settled.hash === undefined && signedAt - askedAt > HOLDS_MS;

    return end(late ? { ...settled, failure: WriteFailure.Late } : settled);
  }
}

/** Looks once more for a change nobody could say anything about, and corrects what the activity has of it. */
export async function lookAgain(write: LimitWrite, hash: string, ports: WritePorts): Promise<WriteState> {
  ports.tell({ phase: WritePhase.Unsure, hash });
  const settled = await settleWrite(write, hash, 0, ports);
  ports.keep({ ...write.entry, result: resultOf(settled, write.done), hash: settled.hash });
  ports.tell(settled);

  return settled;
}
