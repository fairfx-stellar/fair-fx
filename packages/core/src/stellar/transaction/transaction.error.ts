import type { SentTransaction } from '../../index.ts';
import type { ContractFailure, ContractFailureOptions } from '../simulation/index.ts';

/** The options of a TransactionError: the transaction and its contract error, when the network applied it and it failed. */
export interface TransactionErrorOptions extends ContractFailureOptions {
  readonly sent?: SentTransaction | undefined;
}

/** A transaction was sent but not applied: the network refused it, it failed, or it was not seen in time. */
export class TransactionError extends Error {
  override readonly name = 'TransactionError';
  /** The contract error it failed with, when the RPC node said which contract raised it. */
  readonly failure: ContractFailure | null;
  /** Set when the network applied the transaction and it failed: the fee was paid. */
  readonly sent: SentTransaction | undefined;

  constructor(message: string, options: TransactionErrorOptions = {}) {
    super(message, options);
    this.failure = options.failure ?? null;
    this.sent = options.sent;
  }
}
