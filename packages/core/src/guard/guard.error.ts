/** `fx_guard` answered with a value of the wrong shape: the address is not an `fx_guard`, or not this version. */
export class GuardResponseError extends Error {
  override readonly name = 'GuardResponseError';
}
