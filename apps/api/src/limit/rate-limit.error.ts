/** Too many requests came from one address. `after` is how long until it is answered again, like `42 seconds`. */
export class RateLimitError extends Error {
  override readonly name = 'RateLimitError';

  constructor(after: string) {
    super(`Too many requests from this address. Try again in ${after}.`);
  }
}
