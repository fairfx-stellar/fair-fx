import { guardRefusalOf } from './guard-refusal.ts';
import type { GuardOutcome } from './guard.types.ts';

/** What `call` resolves to, or the guard's refusal when it fails with one. Other failures are thrown. */
export async function refusalOutcome<T>(call: () => Promise<T>): Promise<GuardOutcome<T>> {
  try {
    return { value: await call() };
  } catch (error) {
    const refusal = guardRefusalOf(error);
    if (refusal === null) {
      throw error;
    }

    return { refusal };
  }
}
