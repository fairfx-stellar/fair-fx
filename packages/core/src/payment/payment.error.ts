import type { SentTransaction } from '../transaction/index.ts';

/**
 * The network applied a path payment and failed it, because the path would deliver less than its
 * `destMin`. Nothing moved but the fee, which `sent` paid.
 */
export class UnderDestMinError extends Error {
  override readonly name = 'UnderDestMinError';

  constructor(
    message: string,
    readonly sent: SentTransaction,
  ) {
    super(message);
  }
}
