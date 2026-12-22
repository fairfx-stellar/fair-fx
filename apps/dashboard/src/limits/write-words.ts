import { GuardRefusal, TRANSACTION_TIMEOUT_SECONDS } from '@fair-fx/core';
import { WriteFailure, WritePhase, type WriteState } from './limit-write.types.ts';

export interface WriteWords {
  readonly title: string;
  readonly text: string;
}

const FAILURES: Record<WriteFailure, string> = {
  [WriteFailure.Unfunded]: 'Your account has no XLM on Testnet yet, and the network fee is paid in XLM.',
  [WriteFailure.Late]: `It was signed too late: a transaction holds for ${TRANSACTION_TIMEOUT_SECONDS} seconds. Try again, and sign a little sooner.`,
};

/** Why the contract refused, for the refusals a limit can get. */
export function refusalText(refusal: GuardRefusal | undefined): string {
  switch (refusal) {
    case GuardRefusal.InvalidPolicy:
      return 'The contract does not take these values.';
    default:
      return 'The contract refused it.';
  }
}

/** What a change of a limit is doing, or what became of it, the limit first. `null` while nothing was asked. */
export function writeWords({ phase, hash, refusal, failure }: WriteState, wallet: string): WriteWords | null {
  switch (phase) {
    case WritePhase.Idle:
      return null;
    case WritePhase.Checking:
      return { title: 'Asking the contract', text: 'Nothing is signed yet.' };
    case WritePhase.Signing:
      return { title: `Sign it in ${wallet}`, text: `Nothing changes until you do. It holds for ${TRANSACTION_TIMEOUT_SECONDS} seconds.` };
    case WritePhase.Sending:
      return { title: 'Sent to Testnet', text: 'Usually about 5 seconds. If you close this page, the result will be in Activity.' };
    case WritePhase.Unsure:
      return { title: 'Testnet has not said yet whether it was applied', text: 'FairFX looks it up and reads your limit again. This takes up to a minute.' };
    case WritePhase.Done:
      return { title: 'Done', text: 'The contract has it.' };
    case WritePhase.NotSigned:
      return { title: 'Your limit is as it was', text: 'You did not sign, so nothing was sent.' };
    case WritePhase.Refused:
      return { title: 'Your limit is as it was', text: refusalText(refusal) };
    case WritePhase.Failed:
      return { title: 'Your limit is as it was', text: failure !== undefined ? FAILURES[failure] : hash === undefined ? 'Testnet did not take the transaction. Try again.' : 'Testnet undid the transaction. Only the network fee was paid.' };
    case WritePhase.Unknown:
      return { title: 'Not known whether it was applied', text: 'Testnet does not answer. Look the transaction up before you sign again.' };
  }
}

/** Whether a change is under way, so that no second one may start. */
export function isUnderWay({ phase }: WriteState): boolean {
  return [WritePhase.Checking, WritePhase.Signing, WritePhase.Sending, WritePhase.Unsure].includes(phase);
}

/** What the main button of the question says while it cannot be pressed. */
export function waitingLabel({ phase }: WriteState, wallet: string): string | null {
  switch (phase) {
    case WritePhase.Checking:
      return 'Asking the contract';
    case WritePhase.Signing:
      return `Waiting for ${wallet}`;
    case WritePhase.Sending:
      return 'Sending to Testnet';
    case WritePhase.Unsure:
      return 'Looking it up';
    default:
      return null;
  }
}
