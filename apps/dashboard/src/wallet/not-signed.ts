import { NotSignedError } from './not-signed.error.ts';

/** Whether `error`, or what caused it, is a signature that did not come back. */
export function isNotSigned(error: unknown): boolean {
  return error instanceof NotSignedError || (error instanceof Error && error.cause !== undefined && isNotSigned(error.cause));
}

/** The signed transaction `ask` resolves to. Whatever goes wrong in the wallet is a NotSignedError. */
export async function signedBy(ask: () => Promise<string>): Promise<string> {
  try {
    return await ask();
  } catch (cause) {
    throw new NotSignedError('the wallet gave no signature', { cause });
  }
}
