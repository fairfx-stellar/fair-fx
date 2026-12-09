/** A key could not be read, or a signer returned something other than the transaction it was given, signed. */
export class SignerError extends Error {
  override readonly name = 'SignerError';
}
