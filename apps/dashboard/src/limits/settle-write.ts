import { TransactionResult } from '../activity/index.ts';
import { type LimitWrite, WritePhase, type WritePorts, type WriteState } from './limit-write.types.ts';

/** How long after its time a transaction can still show up, and how often it is looked up until then. */
export const SHOWS_UP_MS = 15_000;
export const LOOK_AGAIN_MS = 3000;

/**
 * What became of a transaction the network said nothing about. It is looked up until it shows or its time is
 * over: until then it could still be applied, and a second one would be a second change. After that the
 * contract is asked for the limit itself, which says it for certain.
 */
export async function settleWrite(write: LimitWrite, hash: string, holdsUntil: number, { look, now, wait }: Pick<WritePorts, 'look' | 'now' | 'wait'>): Promise<WriteState> {
  for (;;) {
    const over = now() > holdsUntil + SHOWS_UP_MS;
    const found = await look(hash).catch(() => null);
    if (found === TransactionResult.Applied) {
      return { phase: WritePhase.Done, hash };
    }

    if (found === TransactionResult.Failed) {
      return { phase: WritePhase.Failed, hash };
    }

    if (over) {
      return found === null ? { phase: WritePhase.Unknown, hash } : settledByLimit(write, hash);
    }

    await wait(LOOK_AGAIN_MS);
  }
}

/** What the limit in the contract says, for a transaction that never showed up. */
export async function settledByLimit(write: LimitWrite, hash: string): Promise<WriteState> {
  try {
    return (await write.holds()) ? { phase: WritePhase.Done, hash } : { phase: WritePhase.Failed };
  } catch {
    return { phase: WritePhase.Unknown, hash };
  }
}
