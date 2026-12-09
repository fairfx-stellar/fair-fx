/**
 * A request that cannot be asked: a pair that is not configured, an amount that does not parse, an
 * owner that is not an account ID, or a network with no `fx_guard`.
 */
export class RequestError extends Error {
  override readonly name = 'RequestError';
}
