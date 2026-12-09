import { guardRefusalOf } from './guard-refusal-of.ts';

/** What `call` resolves to. A failure the `fx_guard` at `guardId` raised rejects as a GuardRefusalError. */
export async function withGuardRefusals<T>(guardId: string, call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    throw guardRefusalOf(error, guardId);
  }
}
