/** No signature came back from the wallet: the person refused, or it could not. Nothing was sent. */
export class NotSignedError extends Error {
  override readonly name = 'NotSignedError';
}
