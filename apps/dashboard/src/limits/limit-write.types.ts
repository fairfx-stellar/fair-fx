import type { GuardOutcome, GuardRefusal, SentTransaction, Signer } from '@fair-fx/core';
import type { ActivityResult, LimitActivity, TransactionResult } from '../activity/index.ts';

/** How far a change of a limit is. */
export enum WritePhase {
  /** Nothing was asked. */
  Idle = 'idle',
  /** The contract is asked whether it takes the change. Nothing is signed. */
  Checking = 'checking',
  /** The wallet has the transaction. */
  Signing = 'signing',
  /** Signed, and sent to the network. */
  Sending = 'sending',
  /** The network did not say what became of it: it is looked up, and the limit is read again. */
  Unsure = 'unsure',
  Done = 'done',
  NotSigned = 'not_signed',
  /** The contract refused it. */
  Refused = 'refused',
  /** It was not applied, and the limit is as it was. */
  Failed = 'failed',
  /** Neither the network nor the contract could be asked. */
  Unknown = 'unknown',
}

/** Why a change failed, when there is something to do about it. */
export enum WriteFailure {
  /** The account does not exist on Testnet yet: it needs XLM. */
  Unfunded = 'unfunded',
  /** It was signed after the time a transaction holds for. */
  Late = 'late',
}

export interface WriteState {
  readonly phase: WritePhase;
  /** The transaction, once it is signed. */
  readonly hash?: string;
  readonly refusal?: GuardRefusal;
  readonly failure?: WriteFailure;
}

/** One change of a limit: to set it, or to remove it. */
export interface LimitWrite {
  /** Asks the contract for the change, signed through `signer`. */
  readonly send: (signer: Signer) => Promise<GuardOutcome<SentTransaction>>;
  /** Whether the contract holds the limit as it was asked. */
  readonly holds: () => Promise<boolean>;
  /** What the activity keeps of it, whatever becomes of it. */
  readonly entry: Omit<LimitActivity, 'result' | 'hash'>;
  readonly done: ActivityResult.LimitSet | ActivityResult.LimitRemoved;
}

/** What a change needs around it. */
export interface WritePorts {
  readonly signer: Signer;
  /** Rejects when the person stops waiting for the wallet. A signature that comes later is not sent. */
  readonly givenUp: Promise<never>;
  readonly tell: (state: WriteState) => void;
  readonly keep: (entry: LimitActivity) => void;
  readonly look: (hash: string) => Promise<TransactionResult>;
  readonly funded: () => Promise<boolean>;
  readonly now: () => number;
  readonly wait: (ms: number) => Promise<void>;
}
