/** A transaction was sent but not applied: the network refused it, it failed, or it was not seen in time. */
export class TransactionError extends Error {
  override readonly name = 'TransactionError';
}
