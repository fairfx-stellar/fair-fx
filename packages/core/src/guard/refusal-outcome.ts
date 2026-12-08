import { GuardRefusalError } from './guard-refusal.error.ts';
import type { GuardOutcome } from './guard.types.ts';

/** What `call` resolves to, or the guard's refusal when it rejects with a GuardRefusalError. Other failures are thrown. */
export async function refusalOutcome<T>(call: () => Promise<T>): Promise<GuardOutcome<T>> {
  try {
    return { value: await call() };
  } catch (error) {
    if (!(error instanceof GuardRefusalError)) {
      throw error;
    }

    return error.sent === undefined ? { refusal: error.refusal } : { refusal: error.refusal, sent: error.sent };
  }
}
