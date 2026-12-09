/** A quote that cannot be asked for: a pair that is not configured, or an amount that does not parse. */
export class QuoteRequestError extends Error {
  override readonly name = 'QuoteRequestError';
}
