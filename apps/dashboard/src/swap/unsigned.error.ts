import type { UnsignedCause } from './attempt.types.ts';

/** The swap was stopped before there was a signature to send. */
export class UnsignedError extends Error {
  override readonly name = 'UnsignedError';

  constructor(readonly why: UnsignedCause) {
    super(`nothing was signed: ${why}`);
  }
}
