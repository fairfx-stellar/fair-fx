import type { SentTransaction } from '../transaction/index.ts';
import type { GuardRefusal } from './guard.types.ts';

/** The options of a GuardRefusalError: the transaction, when the network applied it and the guard made it fail. */
export interface GuardRefusalOptions extends ErrorOptions {
  readonly sent?: SentTransaction | undefined;
}

/** `fx_guard` itself refused the call. A port rejects with this error and with nothing else for a refusal. */
export class GuardRefusalError extends Error {
  override readonly name = 'GuardRefusalError';
  readonly sent: SentTransaction | undefined;

  constructor(
    readonly refusal: GuardRefusal,
    options: GuardRefusalOptions = {},
  ) {
    super(`fx_guard refused the call: ${refusal}`, options);
    this.sent = options.sent;
  }
}
